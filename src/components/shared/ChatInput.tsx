"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, ChevronUp,  SendHorizonal } from "lucide-react";
import Image from "next/image";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Model {
  id: string;
  name: string;
  description: string;
  iconPath: string;
  credits?: number;
  disabled?: boolean;
  tooltipMessage?: string;
}

interface ChatInputProps {
  placeholder?: string;
  onSubmit?: (message: string, selectedModel: string) => void;
  showModelSelector?: boolean;
  models?: Model[];
  defaultModel?: string;
}

export function ChatInput({
  placeholder = "What do you want to learn about today?",
  onSubmit,
  showModelSelector = true,
  models = [
    {
      id: "base",
      name: "Lite",
      description: "Reliable standard enrichments",
      iconPath: "/model-icons/Base_icon.png",
    },
    {
      id: "core",
      name: "Core",
      description: "Cross-referenced complex insights",
      iconPath: "/model-icons/Core_icon.png",
    },
  ],
  defaultModel = "Lite",
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [selectedModel, setSelectedModel] = useState(defaultModel);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && onSubmit) {
      onSubmit(message, selectedModel);
      setMessage("");
    }
  };

  const selectedModelData =
    models.find((m) => m.id === selectedModel.toLowerCase()) || models[0];

  return (
    <div className="w-full  mx-auto ">
      <form onSubmit={handleSubmit}>
        {/* Input Container - Vertical layout */}
        <div className="bg-white border rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            {/* Input Field - Top */}
            <Input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={placeholder}
              className="!border-none !outline-none !bg-transparent !shadow-none focus:!border-none focus:!outline-none focus:!ring-0 focus:!ring-offset-0 focus-visible:!ring-0 focus-visible:!ring-offset-0 !text-sm text-gray-400 placeholder:text-gray-400 px-0 py-0 font-light"
            />

            {/* Bottom Row - Model Selector + Submit Button */}
            <div className="flex flex-row items-center justify-between gap-3">
              {/* Model Selector - Left */}
              {showModelSelector && (
                <DropdownMenu onOpenChange={setIsDropdownOpen}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-auto min-w-0 flex-shrink-0 bg-brand-orange! border-none! rounded-sm px-3 py-1.5  flex items-center gap-2"
                    >
                      <div className="w-2 h-2 rounded-full bg-white flex-shrink-0" />
                      <span className="text-sm text-white">{selectedModel}</span>
                      {isDropdownOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 text-white flex-shrink-0" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-white flex-shrink-0" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-72 sm:w-64 border border-border rounded-lg shadow-lg p-2"
                    sideOffset={8}
                  >
                    {models.map((model) => (
                      model.disabled ? (
                        <TooltipProvider key={model.id} delayDuration={100}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div>
                                <DropdownMenuItem
                                  disabled
                                  className="flex items-start gap-3 p-3 rounded-lg opacity-50 cursor-not-allowed"
                                >
                                  <Image
                                    src={model.iconPath}
                                    alt={model.name}
                                    width={16}
                                    height={16}
                                    className="mt-0.5 flex-shrink-0"
                                  />
                                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-medium text-sm">{model.name}</span>
                                      {model.credits && (
                                        <span className="text-xs font-semibold text-white bg-brand-orange px-2 py-0.5 rounded-full whitespace-nowrap">
                                          {model.credits} credits
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-xs text-muted-foreground line-clamp-2">
                                      {model.description}
                                    </span>
                                  </div>
                                </DropdownMenuItem>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-xs">
                              <p>{model.tooltipMessage}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : (
                        <DropdownMenuItem
                          key={model.id}
                          onClick={() => setSelectedModel(model.name)}
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer"
                        >
                          <Image
                            src={model.iconPath}
                            alt={model.name}
                            width={16}
                            height={16}
                            className="mt-0.5 flex-shrink-0"
                          />
                          <div className="flex flex-col gap-1 min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-sm">{model.name}</span>
                              {model.credits && (
                                <span className="text-xs font-semibold text-white bg-brand-orange px-2 py-0.5 rounded-full whitespace-nowrap">
                                  {model.credits} Credits
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground line-clamp-2">
                              {model.description}
                            </span>
                          </div>
                        </DropdownMenuItem>
                      )
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Submit Button - Right */}
              <Button
                className="rounded-lg! w-9 h-9 p-0 bg-black flex-shrink-0 "
                disabled={!message.trim()}
              >
                <SendHorizonal className="h-4 w-4 text-white " />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}