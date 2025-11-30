import { Platform } from 'react-native';

if (Platform.OS !== 'web') {
    const setupPolyfills = async () => {
        try {
            // @ts-ignore - polyfill modules may not have types
            const structuredClone = (await import('@ungap/structured-clone')).default;
            // @ts-ignore
            const { polyfillGlobal } = await import('react-native/Libraries/Utilities/PolyfillFunctions');
            // @ts-ignore
            const { TextEncoderStream, TextDecoderStream } = await import(
                '@stardazed/streams-text-encoding'
            );

            if (!('structuredClone' in global)) {
                polyfillGlobal('structuredClone', () => structuredClone);
            }

            polyfillGlobal('TextEncoderStream', () => TextEncoderStream);
            polyfillGlobal('TextDecoderStream', () => TextDecoderStream);
        } catch (error) {
            console.warn('Failed to setup polyfills:', error);
        }
    };

    setupPolyfills();
}

export { };

