import { afterEach, expect, test, vi } from 'vitest';
import { StrictMode, createElement, createRef, act } from 'react';
import { createRoot } from 'react-dom/client';
import { VOIDX } from '../src/index.ts';

const proof = 'a'.repeat(64);
const options = { endpoint: '/check', trigger: 'manual', name: 'verification' };

/**
 * Clear globals and the form after each example.
 * @returns {void}
 */
afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

/**
 * Simulate a challenge and a successful server response.
 * @returns {HTMLFormElement} Form containing the widget.
 */
function fixture() {
    vi.stubGlobal(
        'fetch',
        vi
            .fn()
            .mockResolvedValueOnce(
                Response.json({ id: 'id', type: 'javascript', ttl: 60, params: { nonce: 'test' } }),
            )
            .mockResolvedValueOnce(Response.json({ token: proof, ttl: 60 })),
    );
    const form = document.createElement('form');
    document.body.append(form);
    return form;
}

/**
 * Verify Strict Mode, fresh callbacks and stable tokens across parent renders.
 * @returns {Promise<void>}
 */
test('keeps exactly one widget and clears the proof on option changes', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const form = fixture();
    const root = createRoot(form);
    const ref = createRef();
    const onReady = vi.fn();

    /**
     * Render the current settings.
     * @param action Server action to request.
     * @returns {PromiseLike<void>} Completion of React effects.
     */
    function render(action) {
        return act(() => {
            root.render(
                createElement(
                    StrictMode,
                    null,
                    createElement(VOIDX, { ...options, action, ref, onReady }),
                ),
            );
        });
    }

    await render('contact');
    expect(form.querySelectorAll('.void-widget')).toHaveLength(1);
    expect(await ref.current.execute()).toBe(proof);
    expect(onReady).toHaveBeenCalledWith(proof);
    await render('contact');
    expect(new FormData(form).get('verification')).toBe(proof);
    await render('signup');
    expect(new FormData(form).get('verification')).toBe('');

    await act(() => {
        root.unmount();
    });
    expect(form.childElementCount).toBe(0);
    expect(ref.current).toBeNull();
});
