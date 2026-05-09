/**
 * Input validation utilities with detailed error messages
 * Provides validators for common input types across the application
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Username/Player Name Validation
export const USERNAME_MIN_LENGTH = 2;
export const USERNAME_MAX_LENGTH = 30;

export function validateUsername(value: string | undefined): ValidationResult {
  if (!value) {
    return { isValid: false, error: 'Username is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Username cannot be empty or just whitespace' };
  }

  if (trimmed.length < USERNAME_MIN_LENGTH) {
    return { isValid: false, error: `Username must be at least ${USERNAME_MIN_LENGTH} characters` };
  }

  if (trimmed.length > USERNAME_MAX_LENGTH) {
    return { isValid: false, error: `Username cannot exceed ${USERNAME_MAX_LENGTH} characters` };
  }

  // Allow alphanumeric, spaces, hyphens, underscores, and common punctuation
  if (!/^[a-zA-Z0-9_\-\.\s]+$/.test(trimmed)) {
    return { isValid: false, error: 'Username can only contain letters, numbers, spaces, hyphens, underscores, and periods' };
  }

  return { isValid: true };
}

// Room Code Validation
export const ROOM_CODE_MIN_LENGTH = 3;
export const ROOM_CODE_MAX_LENGTH = 20;

export function validateRoomCode(value: string | undefined): ValidationResult {
  if (!value) {
    return { isValid: false, error: 'Room code is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Room code cannot be empty' };
  }

  if (trimmed.length < ROOM_CODE_MIN_LENGTH) {
    return { isValid: false, error: `Room code must be at least ${ROOM_CODE_MIN_LENGTH} characters` };
  }

  if (trimmed.length > ROOM_CODE_MAX_LENGTH) {
    return { isValid: false, error: `Room code cannot exceed ${ROOM_CODE_MAX_LENGTH} characters` };
  }

  // Allow alphanumeric and hyphens only
  if (!/^[a-zA-Z0-9\-]+$/.test(trimmed)) {
    return { isValid: false, error: 'Room code can only contain letters, numbers, and hyphens' };
  }

  return { isValid: true };
}

// Room Name Validation (optional, used for display)
export const ROOM_NAME_MAX_LENGTH = 50;

export function validateRoomName(value: string | undefined): ValidationResult {
  if (!value || value.trim().length === 0) {
    // Room name is optional
    return { isValid: true };
  }

  if (value.length > ROOM_NAME_MAX_LENGTH) {
    return { isValid: false, error: `Room name cannot exceed ${ROOM_NAME_MAX_LENGTH} characters` };
  }

  return { isValid: true };
}

// Password Validation
export const PASSWORD_MIN_LENGTH = 4;
export const PASSWORD_MAX_LENGTH = 32;

export function validatePassword(value: string | undefined): ValidationResult {
  if (!value) {
    return { isValid: false, error: 'Password is required' };
  }

  if (value.length === 0) {
    return { isValid: false, error: 'Password cannot be empty' };
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    return { isValid: false, error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters` };
  }

  if (value.length > PASSWORD_MAX_LENGTH) {
    return { isValid: false, error: `Password cannot exceed ${PASSWORD_MAX_LENGTH} characters` };
  }

  return { isValid: true };
}

// Chat Message Validation
export const CHAT_MESSAGE_MAX_LENGTH = 500;
export const CHAT_MESSAGE_MIN_LENGTH = 1;

export function validateChatMessage(value: string | undefined): ValidationResult {
  if (!value) {
    return { isValid: false, error: 'Message cannot be empty' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Message cannot contain only whitespace' };
  }

  if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
    return { isValid: false, error: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters (${trimmed.length}/${CHAT_MESSAGE_MAX_LENGTH})` };
  }

  return { isValid: true };
}

// Numeric Config Validation
export function validateNumberInRange(
  value: number | string | undefined,
  min: number,
  max: number,
  fieldName: string
): ValidationResult {
  if (value === null || value === undefined || value === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const num = typeof value === 'string' ? Number(value) : value;

  if (!Number.isFinite(num)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }

  if (num < min) {
    return { isValid: false, error: `${fieldName} must be at least ${min}` };
  }

  if (num > max) {
    return { isValid: false, error: `${fieldName} cannot exceed ${max}` };
  }

  return { isValid: true };
}

// Trade Resource Validation
export function validateTradeResources(
  offer: { natural: number; population: number; technology: number },
  request: { natural: number; population: number; technology: number }
): ValidationResult {
  const offerTotal = offer.natural + offer.population + offer.technology;
  const requestTotal = request.natural + request.population + request.technology;

  if (offerTotal === 0 && requestTotal === 0) {
    return { isValid: false, error: 'Offer at least one resource or request something in return' };
  }

  if (offerTotal < 0 || requestTotal < 0) {
    return { isValid: false, error: 'Resource amounts cannot be negative' };
  }

  return { isValid: true };
}

// Color Validation (Hex color code)
export function validateHexColor(value: string | undefined): ValidationResult {
  if (!value) {
    return { isValid: false, error: 'Color is required' };
  }

  if (!/^#[0-9A-F]{6}$/i.test(value)) {
    return { isValid: false, error: 'Invalid color format. Use hex color (e.g., #FF0000)' };
  }

  return { isValid: true };
}

// Utility: Get validation feedback text color (for Mantine)
export function getValidationColor(isValid: boolean): string {
  return isValid ? 'green' : 'red';
}

// Utility: Check if input has unsaved changes
export function hasUnsavedChanges(original: string, current: string): boolean {
  return original.trim() !== current.trim();
}

// Generic ID Validation (Cards, Tiles, Players, etc)
export const ID_MAX_LENGTH = 100;

export function validateId(value: string | undefined, fieldName: string = 'ID'): ValidationResult {
  if (!value || typeof value !== 'string') {
    return { isValid: false, error: `${fieldName} is required and must be a string` };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: `${fieldName} cannot be empty` };
  }

  if (trimmed.length > ID_MAX_LENGTH) {
    return { isValid: false, error: `${fieldName} cannot exceed ${ID_MAX_LENGTH} characters` };
  }

  return { isValid: true };
}
