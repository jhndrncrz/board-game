import { describe, it, expect } from 'vitest';
import {
  validateUsername,
  validateRoomCode,
  validateRoomName,
  validatePassword,
  validateChatMessage,
  validateNumberInRange,
  validateTradeResources,
  validateHexColor,
} from '../validators';

describe('Input Validators', () => {
  describe('validateUsername', () => {
    it('accepts valid usernames', () => {
      expect(validateUsername('Alice')).toEqual({ isValid: true });
      expect(validateUsername('Player-One')).toEqual({ isValid: true });
      expect(validateUsername('User_123')).toEqual({ isValid: true });
      expect(validateUsername('Jo.Smith')).toEqual({ isValid: true });
    });

    it('rejects empty usernames', () => {
      const result = validateUsername('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('rejects whitespace-only usernames', () => {
      const result = validateUsername('   ');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('empty or just whitespace');
    });

    it('rejects usernames below minimum length', () => {
      const result = validateUsername('A');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('at least 2 characters');
    });

    it('rejects usernames exceeding maximum length', () => {
      const longName = 'a'.repeat(31);
      const result = validateUsername(longName);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 30 characters');
    });

    it('rejects usernames with invalid characters', () => {
      const result = validateUsername('User@2024');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('only contain letters, numbers');
    });
  });

  describe('validateRoomCode', () => {
    it('accepts valid room codes', () => {
      expect(validateRoomCode('room-001')).toEqual({ isValid: true });
      expect(validateRoomCode('ABC123')).toEqual({ isValid: true });
      expect(validateRoomCode('test-lobby')).toEqual({ isValid: true });
    });

    it('rejects empty room codes', () => {
      const result = validateRoomCode('');
      expect(result.isValid).toBe(false);
    });

    it('rejects room codes below minimum length', () => {
      const result = validateRoomCode('ab');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('at least 3 characters');
    });

    it('rejects room codes exceeding maximum length', () => {
      const longCode = 'a'.repeat(21);
      const result = validateRoomCode(longCode);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 20 characters');
    });

    it('rejects room codes with invalid characters', () => {
      const result = validateRoomCode('room@123');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('only contain letters, numbers, and hyphens');
    });
  });

  describe('validateRoomName', () => {
    it('accepts valid room names', () => {
      expect(validateRoomName('My Awesome Lobby')).toEqual({ isValid: true });
      expect(validateRoomName('Game Room')).toEqual({ isValid: true });
    });

    it('accepts empty room names (optional field)', () => {
      expect(validateRoomName('')).toEqual({ isValid: true });
      expect(validateRoomName(undefined)).toEqual({ isValid: true });
    });

    it('rejects room names exceeding maximum length', () => {
      const longName = 'a'.repeat(51);
      const result = validateRoomName(longName);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 50 characters');
    });
  });

  describe('validatePassword', () => {
    it('accepts valid passwords', () => {
      expect(validatePassword('secret123')).toEqual({ isValid: true });
      expect(validatePassword('pass1234')).toEqual({ isValid: true });
    });

    it('rejects empty passwords', () => {
      const result = validatePassword('');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('rejects passwords below minimum length', () => {
      const result = validatePassword('abc');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('at least 4 characters');
    });

    it('rejects passwords exceeding maximum length', () => {
      const longPassword = 'a'.repeat(33);
      const result = validatePassword(longPassword);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 32 characters');
    });
  });

  describe('validateChatMessage', () => {
    it('accepts valid chat messages', () => {
      expect(validateChatMessage('Hello everyone!')).toEqual({ isValid: true });
      expect(validateChatMessage('Let me check that.')).toEqual({ isValid: true });
    });

    it('rejects empty messages', () => {
      const result = validateChatMessage('');
      expect(result.isValid).toBe(false);
    });

    it('rejects whitespace-only messages', () => {
      const result = validateChatMessage('   ');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('only whitespace');
    });

    it('rejects messages exceeding maximum length', () => {
      const longMessage = 'a'.repeat(501);
      const result = validateChatMessage(longMessage);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 500 characters');
    });

    it('includes character count in error for long messages', () => {
      const longMessage = 'a'.repeat(501);
      const result = validateChatMessage(longMessage);
      expect(result.error).toContain('501/500');
    });
  });

  describe('validateNumberInRange', () => {
    it('accepts valid numbers in range', () => {
      expect(validateNumberInRange(5, 1, 10, 'Test')).toEqual({ isValid: true });
      expect(validateNumberInRange('8', 1, 10, 'Test')).toEqual({ isValid: true });
    });

    it('rejects numbers below minimum', () => {
      const result = validateNumberInRange(0, 1, 10, 'Players');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('at least 1');
    });

    it('rejects numbers above maximum', () => {
      const result = validateNumberInRange(11, 1, 10, 'Players');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed 10');
    });

    it('rejects non-numeric values', () => {
      const result = validateNumberInRange('abc', 1, 10, 'Value');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('valid number');
    });

    it('rejects undefined values', () => {
      const result = validateNumberInRange(undefined, 1, 10, 'Value');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('required');
    });
  });

  describe('validateTradeResources', () => {
    it('accepts valid trade proposals', () => {
      const result = validateTradeResources(
        { natural: 1, population: 0, technology: 0 },
        { natural: 0, population: 1, technology: 0 }
      );
      expect(result.isValid).toBe(true);
    });

    it('accepts trades with only offer', () => {
      const result = validateTradeResources(
        { natural: 2, population: 1, technology: 0 },
        { natural: 0, population: 0, technology: 0 }
      );
      expect(result.isValid).toBe(true);
    });

    it('accepts trades with only request', () => {
      const result = validateTradeResources(
        { natural: 0, population: 0, technology: 0 },
        { natural: 1, population: 1, technology: 0 }
      );
      expect(result.isValid).toBe(true);
    });

    it('rejects trades with neither offer nor request', () => {
      const result = validateTradeResources(
        { natural: 0, population: 0, technology: 0 },
        { natural: 0, population: 0, technology: 0 }
      );
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Offer at least one resource');
    });

    it('rejects trades with negative amounts', () => {
      const result = validateTradeResources(
        { natural: -1, population: 0, technology: 0 },
        { natural: 0, population: 0, technology: 0 }
      );
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('negative');
    });
  });

  describe('validateHexColor', () => {
    it('accepts valid hex colors', () => {
      expect(validateHexColor('#FF0000')).toEqual({ isValid: true });
      expect(validateHexColor('#00ff00')).toEqual({ isValid: true });
      expect(validateHexColor('#0000FF')).toEqual({ isValid: true });
    });

    it('rejects empty colors', () => {
      const result = validateHexColor('');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('rejects invalid hex format', () => {
      expect(validateHexColor('FF0000').isValid).toBe(false);
      expect(validateHexColor('#GGGGGG').isValid).toBe(false);
      expect(validateHexColor('#00').isValid).toBe(false);
    });
  });
});
