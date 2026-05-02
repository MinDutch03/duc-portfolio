interface VerificationResponse {
  isValid: boolean;
  error?: string;
}

export async function verifyEmail(email: string): Promise<VerificationResponse> {
  try {
    // Basic format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        isValid: false,
        error: "Invalid email address"
      };
    }

    const response = await fetch('/api/verify-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Email verification response not OK:", response.status, errorBody);
      throw new Error("Failed to verify email");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Email verification error:', error);
    return {
      isValid: false,
      error: "Failed to verify email"
    };
  }
}