// No line in this file may get a pinion/no-raw-color warning.
import clsx from 'clsx';

export function Semantic({ active }: { active: boolean }) {
    const label = 'The red team won'; // plain text, not a class
    return (
        <div className={clsx('bg-base-100 text-base-content border-base-300', active && 'ring-accent')}>
            <p className="text-primary bg-primary/10 hover:bg-secondary">semantic colors</p>
            <p className="text-error bg-transparent text-current border-current">keywords</p>
            <p className="text-sm text-lg border-2 bg-cover from-0%">not colors</p>
            <p style={{ color: 'var(--color-primary)', width: '10px' }}>a theme variable</p>
            <p style={{ color: 'currentColor', background: 'transparent' }}>keywords inline</p>
            {/* pn-raw-color: 取引先のロゴの決まった色 */}
            <p className="bg-[#e60012]">declared on the line before (JSX comment)</p>
            <button aria-label="text-white">only class attributes and code strings are checked</button>
            <p className="bg-(--brand) bg-[var(--x)] fill-current">variables are not direct colors</p>
            <p className="text-black">{label}</p> {/* pn-raw-color: 埋め込み先が黒を求める */}
        </div>
    );
}

// pn-raw-color: 印刷用の帳票は白黒に固定する
export const printClasses = 'text-black bg-white';
