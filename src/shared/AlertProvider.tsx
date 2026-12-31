import { createContext, useCallback, useContext, useState, type PropsWithChildren } from 'react';
import { AlertModal, type AlertAction, type AlertOptions } from '@/shared/ConfirmationModal';

export function useAlertDialog() {
  const [alert, setAlert] = useState<AlertOptions | null>(null);
  const dismissAlert = () => setAlert(null);
  const showAlert = useCallback(
    (
      title: string,
      description?: string,
      actions?: AlertAction[],
      appearance?: Pick<AlertOptions, 'tone' | 'icon' | 'destructive'>,
    ) => {
      setAlert({ title, description, actions, ...appearance });
    },
    [],
  );

  return {
    showAlert,
    dismissAlert,
    alert: alert && {
      ...alert,
      actions: alert.actions?.map((action) => ({
        ...action,
        onPress: () => {
          dismissAlert();
          action.onPress?.();
        },
      })),
    },
  };
}

const AlertContext = createContext<ReturnType<typeof useAlertDialog>['showAlert'] | null>(null);

export function useAppAlert() {
  const showAlert = useContext(AlertContext);
  if (!showAlert) throw new Error('useAppAlert requires an AlertProvider.');
  return showAlert;
}

export function AlertProvider({ children }: PropsWithChildren) {
  const { alert, showAlert, dismissAlert } = useAlertDialog();
  return (
    <AlertContext.Provider value={showAlert}>
      {children}
      <AlertModal alert={alert} onDismiss={dismissAlert} />
    </AlertContext.Provider>
  );
}
