import { dataTools } from "./data";
import { developerTools } from "./developer";
import { encodingTools } from "./encoding";
import { networkTools } from "./network";
import { securityTools } from "./security";
import type { Category, Tool } from "./types";

export const tools: Tool[] = [...securityTools, ...encodingTools, ...networkTools, ...dataTools, ...developerTools];
export const categories: Category[] = ["security", "encoding", "network", "data", "developer"];
