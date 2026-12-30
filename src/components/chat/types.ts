import type { ChatFile } from '../../utils/chatWorkspace';

export interface ChatInput {
  text: string;
  images: string[];
  files: ChatFile[];
}
