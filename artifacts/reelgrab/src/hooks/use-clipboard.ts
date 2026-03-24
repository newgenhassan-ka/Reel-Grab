import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export function useClipboard() {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = useCallback(async (text: string, successMessage = "Copied to clipboard!") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: "Success",
        description: successMessage,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to copy",
        description: "Please copy the link manually.",
      });
    }
  }, [toast]);

  const readFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      return text;
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Clipboard Access Denied",
        description: "Please allow clipboard permissions or paste manually.",
      });
      return "";
    }
  }, [toast]);

  return { copyToClipboard, readFromClipboard, copied };
}
