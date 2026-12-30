'use client';

import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { VOIDX as Client, type Listener, type Options } from '@voidx.at/client';

export type VOIDXProps = Options & {
    onStateChange?: Listener;
    onReady?: (proof: string) => void;
    onExpired?: () => void;
    onError?: () => void;
    onVerified?: () => void;
};

export interface VOIDXHandle {
    /** Execute a challenge and return the resulting proof.
     * @returns The current or newly issued proof.
     */
    execute(): Promise<string>;
    /** Clear the current proof. */
    reset(): void;
    /** Confirm that the application accepted the token. */
    markVerified(): void;
}

/** Mount a single client and release it on unmount or configuration changes.
 * @param props Client settings and lifecycle callbacks.
 * @param ref Imperative form controls.
 * @returns A light DOM container for the widget and submission fields.
 */
export const VOIDX = forwardRef<VOIDXHandle, VOIDXProps>(function VOIDX(props, ref) {
    const { onStateChange, onReady, onExpired, onError, onVerified, ...options } = props;
    const host = useRef<HTMLDivElement>(null);
    const client = useRef<Client | null>(null);
    const callbacks = useRef(props);

    /** Keep callbacks current without invalidating a completed proof. */
    useEffect(() => {
        callbacks.current = props;
    });

    /** Bind form controls to the latest mounted client.
     * @returns Stable controller for the parent form.
     */
    useImperativeHandle(
        ref,
        () => ({
            /** Start an attempt.
             * @returns The proof or a rejection before mounting.
             */
            execute: () =>
                client.current?.execute() ?? Promise.reject(new Error('VOIDX is not mounted')),
            /** Clear a pending or completed attempt. */
            reset: () => client.current?.reset(),
            /** Report successful form submission. */
            markVerified: () => client.current?.markVerified(),
        }),
        [],
    );

    /** Rebind only when a client setting changes.
     * @returns Cleanup for this particular instance.
     */
    useEffect(() => {
        const widget = new Client(options);
        client.current = widget;
        /** Forward the latest callbacks.
         * @param state Current state.
         * @param token Server proof, if available.
         */
        const off = widget.on('statechange', (state, token) => {
            const handlers = callbacks.current;
            handlers.onStateChange?.(state, token);
            if (state === 'ready' && token) {
                handlers.onReady?.(token);
            } else if (state === 'expired') {
                handlers.onExpired?.();
            } else if (state === 'error') {
                handlers.onError?.();
            } else if (state === 'verified') {
                handlers.onVerified?.();
            }
        });
        widget.mount(host.current!);

        /** Stop the worker and remove listeners before replacing the instance. */
        return () => {
            off();
            widget.destroy();
            client.current = null;
        };
    }, [
        options.endpoint,
        options.action,
        options.name,
        options.locale,
        options.theme,
        options.appearance,
        options.trigger,
        options.workerUrl,
        options.wasm,
        options.wasmUrl,
        options.timeout,
        options.behaviour,
        options.maxBits,
        options.maxMemoryKiB,
        options.maxIterations,
        options.maxPasses,
        JSON.stringify(options.headers),
        options.respond,
    ]);

    return createElement('div', { ref: host });
});
