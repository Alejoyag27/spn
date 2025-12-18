import fs from 'fs';
import path from 'path';

export function getNextMsisdn(): string {
    const filePath = path.resolve(__dirname, 'msisdnCounter.txt');

    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, '3800003002');
    }

    let current = Number(fs.readFileSync(filePath, 'utf8').trim());
    const next = current + 1;

    fs.writeFileSync(filePath, next.toString());

    return next.toString();
}
