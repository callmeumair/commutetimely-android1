import {useEffect, useState} from 'react';
import NetInfo, {NetInfoStateType} from '@react-native-community/netinfo';

export function useNetStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [type, setType] = useState<NetInfoStateType>(
    'unknown' as NetInfoStateType,
  );

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(Boolean(state.isConnected && state.isInternetReachable));
      setType(state.type);
    });
    return () => unsubscribe();
  }, []);

  return {isOnline, type};
}
