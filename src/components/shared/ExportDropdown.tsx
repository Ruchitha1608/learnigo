"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, FileText } from 'lucide-react';

export type ExportFormat = 'pdf' | 'txt' | 'docx' | 'rtf' | 'md' | 'ppt';

interface ExportDropdownProps {
  onExport: (format: ExportFormat) => void;
  disabled?: boolean;
}

const exportFormats: { format: ExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', icon: FileText },
  { format: 'txt', label: 'TXT', icon: FileText },
  { format: 'docx', label: 'DOCX', icon: FileText },
  { format: 'rtf', label: 'RTF', icon: FileText },
  { format: 'md', label: 'MD', icon: FileText },
  { format: 'ppt', label: 'PPT', icon: FileText },
];

export function ExportDropdown({ onExport, disabled = false }: ExportDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className="gap-2 !bg-card"
        >
          Export
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Export as Document
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="grid grid-cols-2 gap-1 p-1">
          {exportFormats.map(({ format, label, icon: Icon }) => (
            <DropdownMenuItem
              key={format}
              onClick={() => onExport(format)}
              className="flex flex-col items-center justify-center p-3 cursor-pointer"
            >
              <Icon className="h-5 w-5 mb-1 text-muted-foreground" />
              <span className="text-xs font-medium">{label}</span>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
