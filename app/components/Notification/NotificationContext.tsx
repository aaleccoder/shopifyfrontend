import React, {createContext, useState, useContext, useCallback} from 'react';

type NotificationContent = {
  message: string;
  productName: string;
  quantity: number;
  price: string;
};

type NotificationContextType = {
  notification: NotificationContent | null;
  showNotification: (content: NotificationContent, duration?: number) => void;
  hideNotification: () => void;
};

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

export const NotificationProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const [notification, setNotification] =
    useState<NotificationContent | null>(null);
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const hideNotification = useCallback(() => {
    setNotification(null);
    if (timeoutId) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
    }
  }, [timeoutId]);

  const showNotification = useCallback(
    (content: NotificationContent, duration = 5000) => { // Default duration 5 seconds
      setNotification(content);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      const newTimeoutId = setTimeout(() => {
        hideNotification();
      }, duration);
      setTimeoutId(newTimeoutId);
    },
    [hideNotification, timeoutId],
  );

  return (
    <NotificationContext.Provider
      value={{notification, showNotification, hideNotification}}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}; 