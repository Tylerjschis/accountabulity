import React from "react";
import { cn } from "@/lib/utils";

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: boolean;
}

export const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ className, type = "text", label, error, ...props }, ref) => {
    return (
      <div className="form-group">
        <input
          type={type}
          className={cn(
            "form-input peer",
            error && "validation-error",
            className
          )}
          placeholder=" "
          ref={ref}
          {...props}
        />
        <label className="form-label peer-focus:top-[-0.5rem] peer-focus:text-sm peer-focus:text-primary peer-[:not(:placeholder-shown)]:top-[-0.5rem] peer-[:not(:placeholder-shown)]:text-sm peer-[:not(:placeholder-shown)]:text-primary">
          {label}
        </label>
      </div>
    );
  }
);

FloatingInput.displayName = "FloatingInput";

interface FloatingTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: boolean;
}

export const FloatingTextarea = React.forwardRef<HTMLTextAreaElement, FloatingTextareaProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="form-group">
        <textarea
          className={cn(
            "form-input peer resize-none",
            error && "validation-error",
            className
          )}
          placeholder=" "
          ref={ref}
          {...props}
        />
        <label className="form-label peer-focus:top-[-0.5rem] peer-focus:text-sm peer-focus:text-primary peer-[:not(:placeholder-shown)]:top-[-0.5rem] peer-[:not(:placeholder-shown)]:text-sm peer-[:not(:placeholder-shown)]:text-primary">
          {label}
        </label>
      </div>
    );
  }
);

FloatingTextarea.displayName = "FloatingTextarea";
