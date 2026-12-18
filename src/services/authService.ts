import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters({
    hd: 'hbplus.fit',
    prompt: 'select_account',
  });
  return provider;
}

export async function signInWithGoogleWeb(auth: Auth): Promise<User> {
  const provider = createGoogleProvider();
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function signInWithGoogleIdToken(
  auth: Auth,
  idToken: string,
): Promise<User> {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return result.user;
}

export async function signOutFirebase(auth: Auth): Promise<void> {
  await signOut(auth);
}
