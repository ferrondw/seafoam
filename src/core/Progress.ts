export class Progress<T> {
    constructor(private onChanged: (value: T) => void) { }

    public Report(value: T) {
        this.onChanged(value);
    }
}