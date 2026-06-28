export const openDatabaseSync = () => ({
  execSync: jest.fn(),
  runSync: jest.fn(),
  getAllSync: jest.fn().mockReturnValue([]),
  getFirstSync: jest.fn().mockReturnValue(null),
});
