import { SuiTxBlock } from "src/libs/suiTxBuilder/index.js";
import { SuiKit } from "src/suiKit.js";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("SuiKit.dryRunTxn arguments", () => {
	const suiKit = new SuiKit({
		mnemonics: "test test test test test test test test test test test test",
	});
	const dryRunTx = vi.fn();
	suiKit.suiInteractor.dryRunTx = dryRunTx;

	beforeEach(() => dryRunTx.mockReset());

	it("(tx) uses the default include and the current address", async () => {
		const tx = new SuiTxBlock();
		await suiKit.dryRunTxn(tx);
		expect(dryRunTx).toHaveBeenCalledWith(tx, undefined);
		expect(tx.getData().sender).toBe(suiKit.currentAddress);
	});

	it("(tx, include) treats the second argument as include", async () => {
		const tx = new SuiTxBlock();
		await suiKit.dryRunTxn(tx, { effects: true });
		expect(dryRunTx).toHaveBeenCalledWith(tx, { effects: true });
		expect(tx.getData().sender).toBe(suiKit.currentAddress);
	});

	it("(tx, derivePathParams) treats the second argument as derive path params", async () => {
		const tx = new SuiTxBlock();
		await suiKit.dryRunTxn(tx, { accountIndex: 1 });
		expect(dryRunTx).toHaveBeenCalledWith(tx, undefined);
		expect(tx.getData().sender).toBe(suiKit.getAddress({ accountIndex: 1 }));
		expect(tx.getData().sender).not.toBe(suiKit.currentAddress);
	});

	it("(tx, derivePathParams, include) uses both", async () => {
		const tx = new SuiTxBlock();
		await suiKit.dryRunTxn(tx, { accountIndex: 1 }, { events: true });
		expect(dryRunTx).toHaveBeenCalledWith(tx, { events: true });
		expect(tx.getData().sender).toBe(suiKit.getAddress({ accountIndex: 1 }));
	});

	it("(tx, undefined, include) keeps the current address", async () => {
		const tx = new SuiTxBlock();
		await suiKit.dryRunTxn(tx, undefined, { effects: true });
		expect(dryRunTx).toHaveBeenCalledWith(tx, { effects: true });
		expect(tx.getData().sender).toBe(suiKit.currentAddress);
	});
});
