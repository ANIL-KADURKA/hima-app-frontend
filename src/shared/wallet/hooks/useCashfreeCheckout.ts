import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { CFErrorResponse, CFPaymentGatewayService } from 'react-native-cashfree-pg-sdk';
import {
  CFDropCheckoutPayment,
  CFEnvironment,
  CFPaymentComponentBuilder,
  CFPaymentModes,
  CFSession,
  CFThemeBuilder,
} from 'cashfree-pg-api-contract';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import { createPaymentOrder, verifyPaymentOrder } from '@/shared/wallet/api/walletApi';
import { APP_ROUTES } from '@/routes';

export function useCashfreeCheckout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const activeOrderId = useRef<string | null>(null);
  const sdkReady = useRef(false);
  const handledOrderId = useRef<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const updateSession = useCallback(
    (next: AuthSession | null) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
    [queryClient],
  );

  const verify = useCallback(async () => {
    if (!session || !activeOrderId.current) return false;
    const result = await verifyPaymentOrder(session, updateSession, activeOrderId.current);
    if (result.status === 'paid') {
      const completedOrderId = activeOrderId.current;
      setMessage('Payment successful. Your call credits have been added.');
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
      router.replace(APP_ROUTES.paymentSuccess(completedOrderId));
      return true;
    } else {
      setMessage('Payment is still being confirmed. Check your payment history shortly.');
      return false;
    }
  }, [queryClient, router, session, updateSession]);

  const startVerification = useCallback(() => {
    const orderId = activeOrderId.current;
    if (!orderId || handledOrderId.current === orderId) return;
    handledOrderId.current = orderId;
    void verify()
      .then((navigated) => {
        if (!navigated) setIsVerifying(false);
      })
      .catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : 'Could not confirm this payment yet.');
        setIsVerifying(false);
      });
  }, [verify]);

  useEffect(() => {
    try {
      CFPaymentGatewayService.setCallback({
        onVerify: startVerification,
        onError: (error: CFErrorResponse) => {
          setMessage(error.getMessage() || 'Payment was cancelled or could not be completed.');
          startVerification();
        },
      });
      sdkReady.current = true;
      return () => CFPaymentGatewayService.removeCallback();
    } catch {
      sdkReady.current = false;
      return undefined;
    }
  }, [startVerification]);

  const checkout = useMutation({
    mutationFn: async (packageId: string) => {
      if (!session) throw new Error('Sign in again to continue.');
      if (!sdkReady.current) throw new Error('Install the latest HIMA development build to pay.');
      if (!session.user.phone_number) {
        throw new Error('Add your phone number in Edit Profile before purchasing call credits.');
      }
      setMessage(null);
      const order = await createPaymentOrder(
        session,
        updateSession,
        packageId,
        Crypto.randomUUID(),
      );
      activeOrderId.current = order.id;
      handledOrderId.current = null;
      setIsVerifying(true);
      const environment =
        order.paymentEnvironment === 'production'
          ? CFEnvironment.PRODUCTION
          : CFEnvironment.SANDBOX;
      const cashfreeSession = new CFSession(
        order.paymentSessionId,
        order.providerOrderId,
        environment,
      );
      const components = new CFPaymentComponentBuilder()
        .add(CFPaymentModes.UPI)
        .add(CFPaymentModes.CARD)
        .add(CFPaymentModes.NB)
        .build();
      const theme = new CFThemeBuilder()
        .setNavigationBarBackgroundColor('#F00087')
        .setNavigationBarTextColor('#FFFFFF')
        .setButtonBackgroundColor('#F00087')
        .setButtonTextColor('#FFFFFF')
        .setPrimaryTextColor('#25232A')
        .setSecondaryTextColor('#85838D')
        .setBackgroundColor('#FFFFFF')
        .build();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      try {
        CFPaymentGatewayService.doPayment(
          new CFDropCheckoutPayment(cashfreeSession, components, theme),
        );
      } catch (error) {
        setIsVerifying(false);
        throw error;
      }
    },
  });

  return { checkout, isVerifying, message, clearMessage: () => setMessage(null) };
}
