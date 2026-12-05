"use client";
import { useState } from "react";
import { toLatinDigits } from "@/lib/format";

function groupPrice(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function GroupedPriceInput({ value: digits, onValueChange, ...props }: {
  value: string;
  onValueChange: (digits: string) => void;
} & Pick<React.ComponentProps<"input">, "aria-label" | "className" | "disabled" | "id" | "placeholder" | "required">) {
  return <input {...props} type="text" inputMode="numeric" dir="ltr" value={groupPrice(digits)}
      onChange={(event) => {
        const input = event.currentTarget;
        const value = toLatinDigits(input.value);
        const next = value.replace(/[,٬\s]/g, "");
        if (!/^\d*$/.test(next)) return;
        const beforeCaret = value.slice(0, input.selectionStart ?? value.length).replace(/\D/g, "").length;
        const formatted = groupPrice(next);
        let caret = 0;
        let seen = 0;
        while (caret < formatted.length && seen < beforeCaret) {
          if (formatted[caret] !== ",") seen++;
          caret++;
        }
        onValueChange(next);
        requestAnimationFrame(() => {
          if (document.activeElement === input && input.value === formatted) input.setSelectionRange(caret, caret);
        });
      }}
      onKeyDown={(event) => {
        const input = event.currentTarget;
        const caret = input.selectionStart;
        if (caret == null || caret !== input.selectionEnd) return;
        if (event.key === "Backspace" && input.value[caret - 1] === ",") input.setSelectionRange(caret - 1, caret - 1);
        if (event.key === "Delete" && input.value[caret] === ",") input.setSelectionRange(caret + 1, caret + 1);
      }}
    />;
}

export function GroupedIntegerField({ name, label, initialValue, required }: {
  name: string;
  label: string;
  initialValue?: number;
  required?: boolean;
}) {
  const [digits, setDigits] = useState(initialValue == null ? "" : String(initialValue));
  return <label>
    {label}
    <GroupedPriceInput value={digits} onValueChange={setDigits} required={required} />
    <input type="hidden" name={name} value={digits} />
  </label>;
}
