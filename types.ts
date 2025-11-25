export interface JournalEntry {
  id: string;
  content: string;
  date: string; // ISO string
  mood?: string;
  images?: string[]; // Base64 strings
  tags?: string[];
}

export enum Tab {
  HOME = 'HOME',
  JOURNAL = 'JOURNAL',
  GALLERY = 'GALLERY',
  PROFILE = 'PROFILE'
}

export interface UserSettings {
  startDate: string; // ISO String
  partnerName: string;
  userName: string;
}