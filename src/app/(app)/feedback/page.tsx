
"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { FeedbackInput, submitFeedback } from "@/ai/flows/feedback-flow";
import { Send, ThumbsUp } from "lucide-react";

// Re-define schema here for the form since it cannot be imported from a 'use server' file.
const FeedbackFormSchema = z.object({
  name: z.string().describe('The name of the user providing feedback.'),
  email: z.string().email().describe('The email address of the user.'),
  message: z.string().min(10, { message: "Feedback message must be at least 10 characters long." }).describe('The user\'s feedback message.'),
});


export default function FeedbackPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const form = useForm<z.infer<typeof FeedbackFormSchema>>({
    resolver: zodResolver(FeedbackFormSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      message: "",
    },
  });

  const onSubmit = async (values: FeedbackInput) => {
    setLoading(true);
    try {
      const result = await submitFeedback(values);
      console.log("Feedback processed:", result);
      toast({
        title: "Feedback Received!",
        description: "Thank you for your valuable input. We've recorded your feedback.",
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast({
        title: "Submission Failed",
        description: "We couldn't submit your feedback at this time. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (submitted) {
    return (
        <Card className="max-w-2xl mx-auto">
            <CardContent className="p-10 text-center flex flex-col items-center gap-4">
                <ThumbsUp className="w-16 h-16 text-green-500" />
                <h2 className="text-2xl font-bold">Thank You!</h2>
                <p className="text-muted-foreground">
                    Your feedback has been successfully submitted. We appreciate you taking the time to help us improve the application.
                </p>
                <Button onClick={() => setSubmitted(false)}>Submit Another Feedback</Button>
            </CardContent>
        </Card>
    );
  }


  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Submit Feedback or Request Support</CardTitle>
        <CardDescription>
          Have a question, a feature idea, or a bug to report? Let us know! Your feedback is crucial in helping us improve FuelLog.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Email</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Message</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={8}
                      placeholder="Please be as detailed as possible. If you're reporting a bug, describe the steps to reproduce it."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Feedback'}
                {!loading && <Send className="ml-2 h-4 w-4" />}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
