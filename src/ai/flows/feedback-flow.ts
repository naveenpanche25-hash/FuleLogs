
'use server';
/**
 * @fileOverview A user feedback processing flow.
 * 
 * This file defines a Genkit flow for handling user-submitted feedback.
 * It takes the user's message, name, and email, and uses an AI model
 * to categorize the feedback and determine its sentiment.
 * 
 * In a real-world application, this flow could be extended to:
 * - Send an email notification to the support team.
 * - Create a ticket in a project management tool (e.g., Jira, Trello).
 * - Store the categorized feedback in a database for analysis.
 * 
 * - submitFeedback - The main function to process user feedback.
 * - FeedbackInput - The Zod schema for the feedback input.
 * - FeedbackResponse - The Zod schema for the AI's categorized output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Define the input schema for the feedback flow
export const FeedbackInputSchema = z.object({
  name: z.string().describe('The name of the user providing feedback.'),
  email: z.string().email().describe('The email address of the user.'),
  message: z.string().min(10, { message: "Feedback message must be at least 10 characters long." }).describe('The user\'s feedback message.'),
});
export type FeedbackInput = z.infer<typeof FeedbackInputSchema>;

// Define the output schema for the feedback processing
export const FeedbackResponseSchema = z.object({
  category: z.enum(['Bug Report', 'Feature Request', 'Question', 'General Comment'])
    .describe('The category that best fits the user\'s feedback.'),
  sentiment: z.enum(['Positive', 'Negative', 'Neutral'])
    .describe('The overall sentiment of the feedback message.'),
  summary: z.string().describe('A concise one-sentence summary of the user\'s feedback.'),
});
export type FeedbackResponse = z.infer<typeof FeedbackResponseSchema>;

// This is the main function that will be called from the UI.
export async function submitFeedback(input: FeedbackInput): Promise<FeedbackResponse> {
  const response = await feedbackFlow(input);

  // In a real app, you would save the feedback to a database here.
  // For this prototype, we'll just log it to the console and local storage.
  console.log('Processed Feedback:', { ...input, ...response });
  
  if (typeof window !== 'undefined') {
    const existingFeedback = JSON.parse(localStorage.getItem('fuellog_feedback') || '[]');
    existingFeedback.push({ ...input, ...response, submittedAt: new Date() });
    localStorage.setItem('fuellog_feedback', JSON.stringify(existingFeedback));
  }

  return response;
}

// Define the AI prompt for processing the feedback
const feedbackPrompt = ai.definePrompt({
  name: 'feedbackPrompt',
  input: { schema: FeedbackInputSchema },
  output: { schema: FeedbackResponseSchema },
  prompt: `A user has submitted the following feedback for the "FuelLog" petrol pump management app.
  Analyze their message to categorize it, determine the sentiment, and provide a brief summary.

  User Name: {{name}}
  User Email: {{email}}

  Feedback Message:
  """
  {{{message}}}
  """
  
  Please process this feedback and provide the output in the specified JSON format.
  - **category**: Classify the feedback as a 'Bug Report', 'Feature Request', 'Question', or 'General Comment'.
  - **sentiment**: Analyze the tone and determine if the sentiment is 'Positive', 'Negative', or 'Neutral'.
  - **summary**: Write a clear, one-sentence summary of the core issue or suggestion.`,
});


// Define the Genkit flow that orchestrates the feedback processing
const feedbackFlow = ai.defineFlow(
  {
    name: 'feedbackFlow',
    inputSchema: FeedbackInputSchema,
    outputSchema: FeedbackResponseSchema,
  },
  async (input) => {
    const { output } = await feedbackPrompt(input);
    if (!output) {
      throw new Error('The AI model did not return a valid response.');
    }
    return output;
  }
);
