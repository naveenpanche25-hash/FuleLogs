

"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui/button";
import { Bot, Paperclip, SendHorizonal, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { askAssistant } from "@/ai/flows/assistant-flow";
import { useAuth } from "@/context/auth-context";
import Link from "next/link";

type Message = {
    role: 'user' | 'assistant';
    content: string;
}

const suggestedPrompts = [
    "How do I add a new customer?",
    "Where can I see my reports?",
    "How to record an expense?",
    "What does the dashboard show?",
];

export function Assistant() {
    const [isOpen, setIsOpen] = React.useState(false);
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [input, setInput] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const { user } = useAuth();
    
    const sendMessage = async (messageContent: string) => {
        if (!messageContent.trim() || loading) return;

        const userMessage: Message = { role: 'user', content: messageContent };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await askAssistant(messageContent);
            const assistantMessage: Message = { role: 'assistant', content: response };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error("Failed to get response from assistant", error);
            const errorMessage: Message = { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    }

    const handlePromptClick = (prompt: string) => {
        sendMessage(prompt);
    }


    return (
        <>
            <div className="fixed bottom-4 right-4 z-50">
                <Button 
                    size="icon" 
                    className="rounded-full w-14 h-14 shadow-lg"
                    onClick={() => setIsOpen(true)}
                >
                    <Bot className="w-6 h-6" />
                </Button>
            </div>
            <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="fixed bottom-20 right-4 z-50"
                >
                    <Card className="w-[380px] h-[500px] flex flex-col shadow-2xl">
                        <CardHeader className="flex-row items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarFallback>AI</AvatarFallback>
                                    <AvatarImage src="https://picsum.photos/seed/ai/40" data-ai-hint="bot avatar" />
                                </Avatar>
                                <div>
                                    <CardTitle>AI Assistant</CardTitle>
                                    <CardDescription>How can I help you today?</CardDescription>
                                </div>
                            </div>
                             <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden">
                            <ScrollArea className="h-full pr-4">
                               <div className="space-y-4">
                                {messages.length === 0 && !loading ? (
                                    <div className="space-y-2">
                                        <p className="text-sm text-muted-foreground">Here are some things you can ask:</p>
                                        <div className="grid grid-cols-1 gap-2">
                                            {suggestedPrompts.map((prompt, i) => (
                                                <Button
                                                    key={i}
                                                    variant="outline"
                                                    className="justify-start h-auto py-2"
                                                    onClick={() => handlePromptClick(prompt)}
                                                >
                                                    {prompt}
                                                </Button>
                                            ))}
                                        </div>
                                         <div className="pt-4">
                                            <Button variant="outline" className="w-full" asChild>
                                                <Link href="/feedback">Leave Feedback or Get Support</Link>
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    messages.map((message, index) => (
                                        <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                            {message.role === 'assistant' && (
                                                <Avatar className="w-8 h-8">
                                                    <AvatarFallback>AI</AvatarFallback>
                                                    <AvatarImage src="https://picsum.photos/seed/ai/40" data-ai-hint="bot avatar" />
                                                </Avatar>
                                            )}
                                            <div className={`rounded-lg px-3 py-2 text-sm ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                                <p>{message.content}</p>
                                            </div>
                                            {message.role === 'user' && (
                                                <Avatar className="w-8 h-8">
                                                    <AvatarFallback>{user?.name.substring(0,2)}</AvatarFallback>
                                                    <AvatarImage src={`https://picsum.photos/seed/${user?.name}/40`} data-ai-hint="person avatar" />
                                                </Avatar>
                                            )}
                                        </div>
                                    ))
                                )}
                                {loading && messages.length > 0 && (
                                    <div className="flex items-start gap-3">
                                        <Avatar className="w-8 h-8">
                                            <AvatarFallback>AI</AvatarFallback>
                                            <AvatarImage src="https://picsum.photos/seed/ai/40" data-ai-hint="bot avatar" />
                                        </Avatar>
                                        <div className="rounded-lg px-3 py-2 text-sm bg-muted">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-0"></span>
                                                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-75"></span>
                                                <span className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-150"></span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                               </div>
                            </ScrollArea>
                        </CardContent>
                        <CardFooter>
                            <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
                                <Textarea 
                                    placeholder="Ask about a feature..." 
                                    className="min-h-0 max-h-24"
                                    rows={1}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            handleSubmit(e);
                                        }
                                    }}
                                />
                                <Button type="submit" size="icon" disabled={loading}>
                                    <SendHorizonal className="w-4 h-4" />
                                </Button>
                            </form>
                        </CardFooter>
                    </Card>
                </motion.div>
            )}
            </AnimatePresence>
        </>
    )
}
