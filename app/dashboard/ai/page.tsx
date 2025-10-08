"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Send, MessageSquare, Bot, User } from "lucide-react";
import { processTransactionWithAI } from "@/actions/ai-process";

export default function AIAssistantPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, type: "bot", content: "Hello! I'm your financial assistant. You can tell me about transactions, assets, or ask for insights. For example, say 'I paid rent of $1500 today' or 'What were my expenses last month?'" }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = { id: Date.now(), type: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Call the server action to process the transaction with AI
      const result = await processTransactionWithAI(input);
      
      let botMessage;
      if (result.error) {
        botMessage = { 
          id: Date.now() + 1, 
          type: "bot", 
          content: `Error: ${result.error}` 
        };
      } else if (result.success) {
        botMessage = { 
          id: Date.now() + 1, 
          type: "bot", 
          content: result.message 
        };
      } else {
        botMessage = { 
          id: Date.now() + 1, 
          type: "bot", 
          content: "I processed your input, but couldn't determine the action. Please try rephrasing." 
        };
      }
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = { 
        id: Date.now() + 1, 
        type: "bot", 
        content: "Sorry, I encountered an error processing your request. Please try again." 
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">AI Financial Assistant</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="mr-2 h-5 w-5" />
                Conversation
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`flex items-start max-w-[80%] ${message.type === "user" ? "flex-row-reverse" : ""}`}>
                      <div className={`p-3 rounded-lg ${message.type === "user" ? "bg-blue-100 text-blue-900 rounded-br-none" : "bg-gray-100 text-gray-900 rounded-bl-none"}`}>
                        <div className="flex items-center mb-1">
                          {message.type === "user" ? (
                            <>
                              <User className="mr-2 h-4 w-4" />
                              <span className="text-sm font-medium">You</span>
                            </>
                          ) : (
                            <>
                              <Bot className="mr-2 h-4 w-4" />
                              <span className="text-sm font-medium">Assistant</span>
                            </>
                          )}
                        </div>
                        <p>{message.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-start max-w-[80%]">
                      <div className="p-3 bg-gray-100 text-gray-900 rounded-lg rounded-bl-none">
                        <div className="flex items-center mb-1">
                          <Bot className="mr-2 h-4 w-4" />
                          <span className="text-sm font-medium">Assistant</span>
                        </div>
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>How to Use</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p>Examples of what you can say:</p>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li>"I paid rent of $1500 on May 1st"</li>
                  <li>"Got a check for $2000 from Client X yesterday"</li>
                  <li>"I bought $5000 of Tesla stock last week"</li>
                  <li>"What were my expenses last month?"</li>
                  <li>"Show me my asset allocation"</li>
                  <li>"How much did I spend on marketing?"</li>
                </ul>
              </div>
            </CardContent>
          </Card>
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Ask Anything</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your financial query here..."
                  disabled={isLoading}
                />
                <Button 
                  onClick={handleSend} 
                  disabled={isLoading || !input.trim()}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}