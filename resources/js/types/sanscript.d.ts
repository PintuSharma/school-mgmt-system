declare module 'sanscript' {
    type TransliterationOptions = {
        skip_sgml?: boolean;
        syncope?: boolean;
    };

    const Sanscript: {
        t: (
            input: string,
            from: string,
            to: string,
            options?: TransliterationOptions,
        ) => string;
    };

    export default Sanscript;
}
