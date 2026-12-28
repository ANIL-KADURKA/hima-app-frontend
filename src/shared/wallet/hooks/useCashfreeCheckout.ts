import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { CFPaymentGatewayService } from 'react-native-cashfree-pg-sdk';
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
  const activeOrder = useRef<{
    id: string;
    providerOrderId: string;
    verifying: boolean;
  } | null>(null);
  const sdkReady = useRef(false);
  const [message, setMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'checkout' | 'verifying'>('idle');

  const updateSession = useCallback(
    (next: AuthSession | null) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
    [queryClient],
  );

  const startVerification = useCallback(
    async (providerOrderId: string) => {
      const order = activeOrder.current;
      if (!order || order.providerOrderId !== providerOrderId || order.verifying) return;
      order.verifying = true;
      setPhase('verifying');
      try {
        if (!session) throw new Error('Sign in again to check the status of your payment.');
        const result = await verifyPaymentOrder(session, updateSession, order.id);
        if (result.status === 'paid') {
          void queryClient.invalidateQueries({ queryKey: ['payments'] });
          router.replace(APP_ROUTES.paymentSuccess(order.id));
        } else if (result.status === 'failed' || result.status === 'cancelled') {
          setMessage('Payment could not be completed. You can try again.');
        } else {
          setMessage('Payment is still being confirmed. Check your payment history shortly.');
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not confirm this payment yet.');
      } finally {
        activeOrder.current = null;
        setPhase('idle');
      }
    },
    [queryClient, router, session, updateSession],
  );

  useEffect(() => {
    try {
      CFPaymentGatewayService.setCallback({
        onVerify: (providerOrderId) => void startVerification(providerOrderId),
        onError: (error, providerOrderId) => {
          const order = activeOrder.current;
          if (!order || order.verifying) return;
          if (providerOrderId && providerOrderId !== order.providerOrderId) return;
          activeOrder.current = null;
          setPhase('idle');
          setMessage(error.getMessage() || 'Payment was cancelled or could not be completed.');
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
      if (activeOrder.current) return;
      if (!session) throw new Error('Sign in again to continue.');
      if (!sdkReady.current) throw new Error('Install the latest KANYA development build to pay.');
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
      activeOrder.current = {
        id: order.id,
        providerOrderId: order.providerOrderId,
        verifying: false,
      };
      setPhase('checkout');
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      try {
        CFPaymentGatewayService.doPayment(
          new CFDropCheckoutPayment(cashfreeSession, components, theme),
        );
      } catch (error) {
        activeOrder.current = null;
        setPhase('idle');
        throw error;
      }
    },
  });

  return {
    checkout,
    isCheckoutActive: phase !== 'idle',
    isVerifying: phase === 'verifying',
    message,
    clearMessage: () => setMessage(null),
  };
}
