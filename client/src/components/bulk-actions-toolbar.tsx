import React from "react";
import { Button } from "@/components/ui/button";
import { Printer, FileDown, X } from "lucide-react";

interface BulkActionsToolbarProps {
  selectedCount: number;
  isProcessing: boolean;
  onPrint: () => void;
  onExportPDF: () => void;
  onClearSelection: () => void;
}

export function BulkActionsToolbar({ 
  selectedCount, 
  isProcessing, 
  onPrint, 
  onExportPDF, 
  onClearSelection 
}: BulkActionsToolbarProps) {
  if (selectedCount === 0) return null;
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-blue-50 border-t border-blue-200 p-3 shadow-lg z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <span className="font-medium mr-2 text-blue-800">{selectedCount} επιλεγμένα εισιτήρια</span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClearSelection}
            className="text-blue-600 hover:text-blue-800"
          >
            <X className="h-4 w-4 mr-1" />
            Καθαρισμός επιλογής
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline"
            size="sm"
            onClick={onExportPDF}
            disabled={isProcessing}
            className="flex items-center gap-1"
          >
            <FileDown className="h-4 w-4" />
            {isProcessing ? "Επεξεργασία..." : "Εξαγωγή σε PDF"}
          </Button>
          
          <Button 
            variant="default"
            size="sm"
            onClick={onPrint}
            disabled={isProcessing}
            className="flex items-center gap-1"
          >
            <Printer className="h-4 w-4" />
            {isProcessing ? "Επεξεργασία..." : "Μαζική εκτύπωση"}
          </Button>
        </div>
      </div>
    </div>
  );
}