import { useEffect, useRef } from 'react';
import { useAuth, useUser, useClerk } from '@clerk/clerk-react';
import { useAppDispatch } from '../redux/hooks';
import { setAuth, logout, setLoading } from '../redux/slices/authSlice';
import { authApi } from '../lib/api';
import { useNavigate } from 'react-router-dom';

export function AuthWatcher() {
  const { isLoaded, userId, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const clerk = useClerk();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const wasLoggedIn = useRef(false);

  // Track whether enough time has passed since mount to safely dispatch logout.
  const canLogout = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      canLogout.current = true;
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function sync() {
      if (isLoaded && userId && clerkUser) {
        dispatch(setLoading(true));
        try {
          const token = await getToken();
          if (token) {
            const response = await authApi.sync({
              token,
              clerkId: userId,
              email: clerkUser.primaryEmailAddress?.emailAddress || '',
            });

            const userData = response.data.user;
            dispatch(setAuth({
              user: userData,
              token: response.data.accessToken,
              role: userData.role,
            }));

            // Initial login sync tracking
            if (!wasLoggedIn.current) {
              wasLoggedIn.current = true;
            }
          }
        } catch (err) {
          console.error('Auth sync failed', err);
          dispatch(logout());
          clerk.signOut();
        } finally {
          dispatch(setLoading(false));
        }
      } else if (isLoaded && !userId && canLogout.current) {
        dispatch(logout());
        wasLoggedIn.current = false;
      }
    }

    sync();
  }, [isLoaded, userId, clerkUser, dispatch, getToken, navigate]);

  return null;
}
