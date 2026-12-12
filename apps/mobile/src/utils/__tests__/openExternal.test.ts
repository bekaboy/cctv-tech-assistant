import { Linking } from 'react-native';
import { isSafeExternalUrl, openExternal } from '../openExternal';

jest.mock('react-native', () => ({
  Linking: {
    canOpenURL: jest.fn(),
    openURL: jest.fn(),
  },
}));

const canOpenURL = Linking.canOpenURL as jest.Mock;
const openURL = Linking.openURL as jest.Mock;

describe('external links', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    canOpenURL.mockResolvedValue(true);
    openURL.mockResolvedValue(undefined);
  });

  test('accepts only http and https URLs', () => {
    expect(isSafeExternalUrl('https://example.com/manual.pdf')).toBe(true);
    expect(isSafeExternalUrl('http://example.com')).toBe(true);
    expect(isSafeExternalUrl('  https://example.com  ')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeExternalUrl('example.com')).toBe(false);
    expect(isSafeExternalUrl('https://')).toBe(false);
  });

  test('opens a supported URL outside the app', async () => {
    await expect(openExternal('  https://example.com  ')).resolves.toBe(true);
    expect(canOpenURL).toHaveBeenCalledWith('https://example.com');
    expect(openURL).toHaveBeenCalledWith('https://example.com');
  });

  test('does not open unsupported or malformed URLs', async () => {
    canOpenURL.mockResolvedValue(false);
    await expect(openExternal('https://example.com')).resolves.toBe(false);
    expect(openURL).not.toHaveBeenCalled();

    await expect(openExternal('javascript:alert(1)')).resolves.toBe(false);
    expect(canOpenURL).toHaveBeenCalledTimes(1);
  });

  test('reports a failed open without throwing', async () => {
    openURL.mockRejectedValue(new Error('no handler'));
    await expect(openExternal('https://example.com')).resolves.toBe(false);
  });
});
