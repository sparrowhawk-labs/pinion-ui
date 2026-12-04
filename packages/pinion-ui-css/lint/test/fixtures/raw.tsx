// Every line marked as an expected raw color must get exactly one pinion/no-raw-color
// warning; no other line may get one.
import clsx from 'clsx';

export function Raw({ active }: { active: boolean }) {
    const tone = active ? 'ring-emerald-400' : ''; // expect: raw-color
    const gradient = `${tone} from-sky-100`; // expect: raw-color
    return (
        <div className={clsx('p-4', active && 'hover:border-blue-300')}> {/* expect: raw-color */}
            <p className="bg-red-500 p-4">palette background</p> {/* expect: raw-color */}
            <p className="text-gray-700">palette text</p> {/* expect: raw-color */}
            <p className="bg-red-500/50">palette with opacity</p> {/* expect: raw-color */}
            <p className="bg-[#ff0000]">arbitrary hex</p> {/* expect: raw-color */}
            <p className="text-white">white is a direct color too</p> {/* expect: raw-color */}
            <p style={{ color: '#333' }}>inline hex</p> {/* expect: raw-color */}
            <p style={{ backgroundColor: 'rgb(0 0 0)' }}>inline rgb</p> {/* expect: raw-color */}
            <p style={{ borderColor: 'red' }}>inline named color</p> {/* expect: raw-color */}
            {/* pn-raw-color: */}
            <p className="bg-pink-200">a marker without a reason does not count</p> {/* expect: raw-color */}
            <p className={gradient}>{active ? 'on' : 'off'}</p>
        </div>
    );
}
