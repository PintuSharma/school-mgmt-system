import 'jquery';

declare module 'select2' {
    const select2: unknown;

    export default select2;
}

declare module 'select2/dist/js/select2.js' {
    const select2: unknown;

    export default select2;
}

declare global {
    interface JQuery {
        select2(options?: Record<string, unknown> | string): JQuery;
    }
}

export {};
