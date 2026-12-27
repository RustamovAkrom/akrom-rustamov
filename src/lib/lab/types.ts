/** A string in uz, ru, en order. */
export type Text = readonly [uz: string, ru: string, en: string];

export type Category = "encoding" | "security" | "network" | "data" | "developer";

export interface Field {
  id: string;
  type: "text" | "area" | "select" | "number" | "file";
  label: Text;
  value?: string;
  options?: readonly string[];
  accept?: string;
}

export interface Output {
  text?: string;
  rows?: [label: string, value: string][];
  color?: string;
  download?: { url: string; name: string };
}

export type Values = Record<string, string>;

export interface Tool {
  id: string;
  category: Category;
  name: Text;
  description: Text;
  fields: Field[];
  /** Label of a button. When set, the tool runs on click instead of on every keystroke. */
  action?: Text;
  run: (values: Values, file: File | null) => Output | Promise<Output>;
}

/** An error whose message is already translated. */
export class ToolError extends Error {
  constructor(readonly text: Text) {
    super(text[2]);
  }
}
