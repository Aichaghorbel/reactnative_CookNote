import { useAuthStore } from '@/store/useAuthStore';

const account = { name: 'Aicha', email: 'Aicha@test.tn', password: 'motdepasse1' };

beforeEach(() => useAuthStore.setState({ users: [], sessionUserId: null, status: 'idle' }));

it("n'enregistre jamais le mot de passe en clair", async () => {
  await useAuthStore.getState().register(account);
  expect(JSON.stringify(useAuthStore.getState().users)).not.toContain(account.password);
});

it('refuse un email déjà utilisé, quelle que soit la casse', async () => {
  await useAuthStore.getState().register(account);
  await useAuthStore.getState().register({ ...account, email: 'aicha@test.tn' });
  expect(useAuthStore.getState().users).toHaveLength(1);
  expect(useAuthStore.getState().error).toBe('Cet email est déjà utilisé.');
});

it('connecte avec le bon mot de passe seulement', async () => {
  await useAuthStore.getState().register(account);
  useAuthStore.getState().logout();

  await useAuthStore.getState().login({ email: account.email, password: 'mauvais123' });
  expect(useAuthStore.getState().sessionUserId).toBeNull();
  expect(useAuthStore.getState().error).toBe('Identifiants incorrects.');

  await useAuthStore.getState().login(account);
  expect(useAuthStore.getState().sessionUserId).not.toBeNull();
});
