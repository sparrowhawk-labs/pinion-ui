// Every line marked as an expected raw color must get exactly one pinion/no-raw-color
// warning; no other line may get one.
import clsx from 'clsx';
import { Field, Toast, setTone } from './ui';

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
            <p className="bg-red-500!">important suffix</p> {/* expect: raw-color */}
            <p className="!bg-red-600">important prefix</p> {/* expect: raw-color */}
            <p className="[&>*]:bg-red-500">arbitrary variant</p> {/* expect: raw-color */}
            <p className="data-[state=open]:text-blue-700">data variant</p> {/* expect: raw-color */}
            <p className="group-hover/item:border-green-300">named group variant</p> {/* expect: raw-color */}
            <p className="bg-red-500/[.5]">bracket opacity</p> {/* expect: raw-color */}
            <p className="bg-black/50">black with opacity, a usual backdrop</p> {/* expect: raw-color */}
            <p className="bg-[#f00]/50">arbitrary with opacity</p> {/* expect: raw-color */}
            <p className="text-[red]">arbitrary named color</p> {/* expect: raw-color */}
            <p className="bg-[color:#fff]">typed arbitrary color</p> {/* expect: raw-color */}
            <p className="border-s-red-500">logical border side</p> {/* expect: raw-color */}
            <p className="text-shadow-red-500">text shadow</p> {/* expect: raw-color */}
            <p style={{ border: '1px solid red' }}>shorthand with a color</p> {/* expect: raw-color */}
            <p style={{ color: active ? 'red' : 'var(--color-primary)' }}>conditional</p> {/* expect: raw-color */}
            <Toast options={{ className: 'bg-red-500' }} /> {/* expect: raw-color */}
            <Field inputClassName="text-red-500" /> {/* expect: raw-color */}
            <button onClick={() => setTone('bg-green-500')}>callback</button> {/* expect: raw-color */}
            <p className={gradient}>{active ? 'on' : 'off'}</p>
        </div>
    );
}

// A marker at the end of a line covers that line only, not the next one.
export const ok = 'text-black'; // pn-raw-color: printed form
export const leaked = 'bg-red-500'; // expect: raw-color
