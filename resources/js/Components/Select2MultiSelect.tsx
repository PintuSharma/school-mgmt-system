import $ from 'jquery';
import React, { useEffect, useId, useRef } from 'react';
import select2 from 'select2';

type Select2MultiSelectProps = {
    className?: string;
    id?: string;
    options: Array<{
        label: string;
        value: string;
    }>;
    placeholder?: string;
    value: string[];
    onChange: (value: string[]) => void;
};

export default function Select2MultiSelect({
    className,
    id,
    options,
    placeholder = 'Select options',
    value,
    onChange,
}: Select2MultiSelectProps) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const selectRef = useRef<HTMLSelectElement | null>(null);
    const onChangeRef = useRef(onChange);
    const valueRef = useRef(value);

    useEffect(() => {
        onChangeRef.current = onChange;
        valueRef.current = value;
    }, [onChange, value]);

    useEffect(() => {
        const globalWindow = window as Window & {
            $?: typeof $;
            jQuery?: typeof $;
        };

        globalWindow.$ = $;
        globalWindow.jQuery = $;

        const element = selectRef.current;

        if (!element) {
            return;
        }

        let isActive = true;
        let select = $(element);
        let handleChange: (() => void) | null = null;

        const initialize = async () => {
            if (
                typeof select2 === 'function' &&
                typeof $.fn.select2 !== 'function'
            ) {
                select2(window, $);
            }

            if (!isActive) {
                return;
            }

            select = $(element);

            if (typeof select.select2 !== 'function') {
                return;
            }

            select.select2({
                width: '100%',
                placeholder,
                closeOnSelect: false,
                minimumResultsForSearch: 0,
            });

            select.val(valueRef.current).trigger('change.select2');

            handleChange = () => {
                const selected = select.val();

                onChangeRef.current(
                    Array.isArray(selected) ? selected.map(String) : [],
                );
            };

            select.on('change', handleChange);
        };

        void initialize();

        return () => {
            isActive = false;

            if (handleChange) {
                select.off('change', handleChange);
            }

            if (select.data('select2')) {
                select.select2('destroy');
            }
        };
    }, [placeholder, selectId]);

    useEffect(() => {
        const element = selectRef.current;

        if (!element) {
            return;
        }

        $(element).val(value).trigger('change.select2');
    }, [value]);

    useEffect(() => {
        const element = selectRef.current;

        if (!element) {
            return;
        }

        $(element).trigger('change.select2');
    }, [options]);

    return (
        <select
            id={selectId}
            ref={selectRef}
            multiple
            className={className}
            defaultValue={value}
        >
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}
