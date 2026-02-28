// It is recommended to load these from environment variables in a real application.
// For this project, we define them here for easy editing as requested by the user.
// 
// PLEASE REPLACE THESE PLACEHOLDER KEYS WITH YOUR ACTUAL GEMINI API KEYS.
// You can get your keys from Google AI Studio.

export const apiKeys = {
  student: 'AIzaSyBETuX51_r2QUigi43UBarKhWou9gO9K18',
  professional: 'AIzaSyBETuX51_r2QUigi43UBarKhWou9gO9K18',
  public: 'AIzaSyBETuX51_r2QUigi43UBarKhWou9gO9K18',
  admin: 'AIzaSyBETuX51_r2QUigi43UBarKhWou9gO9K18',
};

export type ApiKeyRole = keyof typeof apiKeys;