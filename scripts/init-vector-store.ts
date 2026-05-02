import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import { Document } from "@langchain/core/documents";
import { PineconeStore } from "@langchain/pinecone";
// Import the character content from the character.ts file
import { characterContent } from "../components/character/character.js";
import { v4 as uuidv4 } from "uuid";

// Load environment variables from .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, "../.env") });

// Log environment variables (for debugging, remove in production)
console.log("PINECONE_API_KEY exists:", !!process.env.PINECONE_API_KEY);
console.log("GOOGLE_API_KEY exists:", !!process.env.GOOGLE_API_KEY);

import { getEmbeddings } from "../lib/embeddings.js";

// Helper function to split text into chunks
function splitTextIntoChunks(text: string, chunkSize: number): string[] {
  const chunks: string[] = [];

  // Split by sections first (double newlines)
  const sections = text.split(/\n\n+/);

  let currentChunk = "";

  for (const section of sections) {
    // If adding this section doesn't exceed chunk size
    if ((currentChunk + section).length <= chunkSize) {
      currentChunk += (currentChunk ? "\n\n" : "") + section;
    } else {
      // If current chunk is not empty, add it to chunks
      if (currentChunk) {
        chunks.push(currentChunk);
      }

      // If the section itself is too large, split it further
      if (section.length > chunkSize) {
        // Split by sentences
        const sentences = section.split(/(?<=[.!?])\s+/);
        let sectionChunk = "";

        for (const sentence of sentences) {
          if ((sectionChunk + sentence).length <= chunkSize) {
            sectionChunk += (sectionChunk ? " " : "") + sentence;
          } else {
            if (sectionChunk) {
              chunks.push(sectionChunk);
            }
            sectionChunk = sentence;
          }
        }

        if (sectionChunk) {
          chunks.push(sectionChunk);
        }
      } else {
        // Start a new chunk with current section
        currentChunk = section;
      }
    }
  }

  // Add the last chunk if not empty
  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

// Main function to initialize the vector store
async function initializeVectorStore() {
  try {
    // Check if API keys are available
    if (!process.env.PINECONE_API_KEY) {
      throw new Error(
        "PINECONE_API_KEY is not defined in environment variables"
      );
    }

    if (!process.env.GOOGLE_API_KEY) {
      throw new Error("GOOGLE_API_KEY is not defined in environment variables");
    }

    console.log("API keys found, proceeding with initialization...");

    // Initialize Pinecone client with correct configuration
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });

    // Split the character content into chunks
    const chunks = splitTextIntoChunks(characterContent, 500);
    console.log(`Created ${chunks.length} chunks from character content:`);

    // Log the first few characters of each chunk for verification
    chunks.forEach((chunk, i) => {
      console.log(`Chunk ${i + 1}: ${chunk.substring(0, 50)}...`);
    });

    // Create documents from chunks
    const documents = chunks.map(
      (chunk, i) =>
        new Document({
          pageContent: chunk,
          metadata: {
            source: "character",
            chunk: i,
            section: identifySection(chunk),
            uuid: uuidv4(),
          },
        })
    );

    // Get or create the index
    const indexName = process.env.PINECONE_INDEX_NAME || "duc-portfolio";
    console.log(`Using index name: ${indexName}`);

    // List existing indexes
    const indexes = await pinecone.listIndexes();
    console.log("Available indexes:", indexes);

    const indexExists =
      indexes.indexes?.some((index) => index.name === indexName) || false;

    if (!indexExists) {
      console.log(`Creating index ${indexName}`);
      try {
        await pinecone.createIndex({
          name: indexName,
          dimension: 768, // Gemini embeddings dimension
          metric: "cosine",
          spec: {
            serverless: {
              cloud: "aws",
              region: "us-west-1", // Try a different region if this fails
            },
          },
        });

        // Wait for index initialization
        console.log("Waiting for index to initialize...");
        await new Promise((resolve) => setTimeout(resolve, 60000));
        console.log("Index initialization wait complete");
      } catch (error) {
        console.error(`Error creating index ${indexName}:`, error);

        // Try with a different region as fallback
        console.log("Attempting to create index with alternate region...");
        try {
          await pinecone.createIndex({
            name: indexName,
            dimension: 768,
            metric: "cosine",
            spec: {
              serverless: {
                cloud: "aws",
                region: "us-east-1", // Try a different region
              },
            },
          });
          console.log("Successfully created index with alternate region");

          // Wait for index initialization
          console.log("Waiting for index to initialize...");
          await new Promise((resolve) => setTimeout(resolve, 60000));
          console.log("Index initialization wait complete");
        } catch (secondError) {
          console.error(
            "Failed to create index with alternate region:",
            secondError as Error
          );
          throw new Error(
            `Could not create Pinecone index: ${(secondError as Error).message}`
          );
        }
      }
    } else {
      console.log(`Index ${indexName} already exists`);

      // Delete all existing vectors if index exists
      try {
        const index = pinecone.Index(indexName);
        console.log("Deleting existing vectors in 'character-info' namespace...");
        await index.namespace("character-info").deleteAll();
        console.log("Existing vectors deleted successfully");
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes("not found") || errorMessage.includes("404")) {
          console.log("Namespace 'character-info' not found, skipping deletion.");
        } else {
          console.error("Error deleting existing vectors:", error);
        }
      }
    }

    // Get the index
    const index = pinecone.Index(indexName);

    // Create embeddings instance
    const embeddings = getEmbeddings();

    // Embed the documents and create vectors
    console.log("Embedding documents and creating vectors...");
    const vectors = await Promise.all(
      documents.map(async (doc) => {
        const embedding = await embeddings.embedQuery(doc.pageContent);
        return {
          id: uuidv4(),
          values: embedding,
          metadata: doc.metadata,
        };
      })
    );

    // Upsert vectors to Pinecone in batches
    console.log("Upserting vectors to Pinecone...");
    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.namespace("character-info").upsert(batch);
    }

    console.log("Vector store initialized successfully");

    // Test a query to verify it works
    console.log("Testing a query...");
    const testQuery = "What are Duc's skills?";
    const results = await index.namespace("character-info").query({
      topK: 2,
      vector: await embeddings.embedQuery(testQuery),
    });
    console.log("Test query results:");
    results.matches.forEach((match, i) => {
      if (typeof match.metadata?.pageContent === "string") {
        console.log(
          `Result ${i + 1}: ${match.metadata.pageContent.substring(0, 100)}...`
        );
      }
    });

    // The vectorStore object is no longer created, so we can't return it.
    // If you need to use the vector store later, you can create a PineconeStore instance.
  } catch (error) {
    console.error("Error initializing vector store:", error);
    throw error;
  }
}

// Helper function to identify which section a chunk belongs to
function identifySection(chunk: string): string {
  const lowerChunk = chunk.toLowerCase();

  if (lowerChunk.includes("summary")) return "summary";
  if (lowerChunk.includes("experience")) return "experience";
  if (lowerChunk.includes("education")) return "education";
  if (lowerChunk.includes("projects")) return "projects";
  if (lowerChunk.includes("skills")) return "skills";
  if (lowerChunk.includes("awards")) return "awards";
  if (lowerChunk.includes("languages")) return "languages";
  if (lowerChunk.includes("hobbies")) return "hobbies";
  if (
    lowerChunk.includes("contact") ||
    lowerChunk.includes("email") ||
    lowerChunk.includes("phone")
  )
    return "contact";

  return "general";
}

// Run the initialization
async function main() {
  console.log("Starting vector store initialization...");
  try {
    await initializeVectorStore();
    console.log("Vector store initialization completed successfully!");
  } catch (error) {
    console.error("Failed to initialize vector store:", error);
  }
  process.exit(0);
}

main();
