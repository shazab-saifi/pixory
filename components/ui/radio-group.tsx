"use client";

import { cn } from "@/lib/utils";
import {
  ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  ReactNode,
  useContext,
  useId,
  useState,
} from "react";

type RadioGroupContextValue = {
  disabled: boolean;
  name: string;
  onValueChange: (value: string) => void;
  value: string | undefined;
};

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

type RadioGroupProps = Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
  children: ReactNode;
  defaultValue?: string;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: string) => void;
  value?: string;
};

const RadioGroup = ({
  children,
  className,
  defaultValue,
  disabled = false,
  name,
  onValueChange,
  value,
  ...props
}: RadioGroupProps) => {
  const generatedName = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const selectedValue = value ?? uncontrolledValue;

  const handleValueChange = (nextValue: string) => {
    if (value === undefined) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  };

  return (
    <RadioGroupContext.Provider
      value={{
        disabled,
        name: name ?? generatedName,
        onValueChange: handleValueChange,
        value: selectedValue,
      }}
    >
      <div
        className={cn("grid gap-2", className)}
        data-disabled={disabled ? "" : undefined}
        role="radiogroup"
        {...props}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
};

type RadioGroupItemProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "checked" | "defaultChecked" | "name" | "onChange" | "type" | "value"
> & {
  value: string;
};

const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, disabled, value, ...props }, ref) => {
    const context = useContext(RadioGroupContext);

    if (!context) {
      throw new Error("RadioGroupItem must be used within a RadioGroup.");
    }

    const isDisabled = context.disabled || disabled;
    const isChecked = context.value === value;

    return (
      <span className="inline-flex">
        <input
          checked={isChecked}
          className="peer sr-only"
          disabled={isDisabled}
          name={context.name}
          onChange={() => context.onValueChange(value)}
          ref={ref}
          type="radio"
          value={value}
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border border-gray-400 bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-green-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            isChecked && "border-green-500 [&>span]:scale-100",
            className
          )}
        >
          <span className="size-2 scale-0 rounded-full bg-green-500 transition-transform" />
        </span>
      </span>
    );
  }
);

RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };
