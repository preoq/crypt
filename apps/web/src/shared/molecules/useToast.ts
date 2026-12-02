import { createContext, useContext } from 'react';

/** Set by ToastProvider; calling it shows the message for 3 s. */
export const ShowToast = createContext<(message: string) => void>(() => undefined);

export const useToast = () => useContext(ShowToast);
