/**
 * @description This file is used to aggregate the tools that used to interact with SUI network.
 */

import type { ClientWithCoreApi } from "@mysten/sui/client";
import { coinWithBalance, type Transaction } from "@mysten/sui/transactions";
import { SuiAccountManager } from "./libs/suiAccountManager/index.js";
import {
	getFullnodeUrl,
	type SimulateTransactionInclude,
	type SimulateTransactionResponse,
	SuiInteractor,
	type SuiObjectDataOptions,
} from "./libs/suiInteractor/index.js";
import type { SuiOwnedObject, SuiSharedObject } from "./libs/suiModel/index.js";
import { SuiTxBlock } from "./libs/suiTxBuilder/index.js";
import type {
	DerivePathParams,
	NetworkType,
	SuiAmountsArg,
	SuiKitParams,
	SuiKitReturnType,
	SuiObjectArg,
	SuiTransactionBlockResponse,
	SuiTxArg,
	SuiVecTxArg,
} from "./types/index.js";

const DERIVE_PATH_KEYS = [
	"accountIndex",
	"isExternal",
	"addressIndex",
] satisfies (keyof DerivePathParams)[];

/**
 * @class SuiKit
 * @description This class is used to aggregate the tools that used to interact with SUI network.
 */
export class SuiKit {
	public accountManager: SuiAccountManager;
	public suiInteractor: SuiInteractor;

	/**
	 * Support the following ways to init the SuiToolkit:
	 * 1. mnemonics
	 * 2. secretKey (base64 or hex)
	 * If none of them is provided, will generate a random mnemonics with 24 words.
	 *
	 * @param mnemonics, 12 or 24 mnemonics words, separated by space
	 * @param secretKey, base64 or hex string or bech32, when mnemonics is provided, secretKey will be ignored
	 * @param networkType, 'testnet' | 'mainnet' | 'devnet' | 'localnet', default is 'mainnet'
	 * @param fullnodeUrls, the fullnode url, default is the preconfig fullnode url for the given network type
	 */
	constructor(params: SuiKitParams) {
		const { mnemonics, secretKey, networkType } = params;
		// Init the account manager
		this.accountManager = new SuiAccountManager({ mnemonics, secretKey });

		const network = networkType ?? "mainnet";

		let suiInteractorParams:
			| {
					fullnodeUrls: string[] | undefined;
					network: NetworkType;
			  }
			| {
					suiClients: ClientWithCoreApi[] | undefined;
			  };

		if ("fullnodeUrls" in params) {
			suiInteractorParams = {
				fullnodeUrls: params.fullnodeUrls,
				network,
			};
		} else if ("suiClients" in params) {
			suiInteractorParams = { suiClients: params.suiClients };
		} else {
			suiInteractorParams = {
				fullnodeUrls: [getFullnodeUrl(network)],
				network,
			};
		}

		this.suiInteractor = new SuiInteractor(suiInteractorParams);
	}

	/**
	 * Create SuiTxBlock with sender set to the current signer
	 * @returns SuiTxBlock with sender set to the current signer
	 */
	createTxBlock(): SuiTxBlock {
		const txb = new SuiTxBlock();
		txb.setSender(this.accountManager.currentAddress);
		return txb;
	}

	/**
	 * if derivePathParams is not provided or mnemonics is empty, it will return the keypair.
	 * else:
	 * it will generate signer from the mnemonic with the given derivePathParams.
	 * @param derivePathParams, such as { accountIndex: 2, isExternal: false, addressIndex: 10 }, comply with the BIP44 standard
	 */
	getKeypair(derivePathParams?: DerivePathParams) {
		return this.accountManager.getKeyPair(derivePathParams);
	}

	/**
	 * @description Switch the current account with the given derivePathParams
	 * @param derivePathParams, such as { accountIndex: 2, isExternal: false, addressIndex: 10 }, comply with the BIP44 standard
	 */
	switchAccount(derivePathParams: DerivePathParams) {
		this.accountManager.switchAccount(derivePathParams);
	}

	/**
	 * @description Get the address of the account for the given derivePathParams
	 * @param derivePathParams, such as { accountIndex: 2, isExternal: false, addressIndex: 10 }, comply with the BIP44 standard
	 */
	getAddress(derivePathParams?: DerivePathParams) {
		return this.accountManager.getAddress(derivePathParams);
	}

	get currentAddress() {
		return this.accountManager.currentAddress;
	}

	async getBalance(coinType?: string, derivePathParams?: DerivePathParams) {
		const owner = this.accountManager.getAddress(derivePathParams);
		const { balance } = await this.suiInteractor.currentClient.core.getBalance({
			owner,
			coinType,
		});
		return balance;
	}

	get client() {
		return this.suiInteractor.currentClient;
	}

	async getObjects(
		objectIds: string[],
		options?: {
			include?: SuiObjectDataOptions;
			batchSize?: number;
			switchClientDelay?: number;
		},
	) {
		return this.suiInteractor.getObjects(objectIds, options);
	}

	/**
	 * @description Update objects in a batch
	 * @param suiObjects
	 */
	async updateObjects(suiObjects: (SuiSharedObject | SuiOwnedObject)[]) {
		return this.suiInteractor.updateObjects(suiObjects);
	}

	async signTxn(
		tx: Uint8Array | Transaction | SuiTxBlock,
		derivePathParams?: DerivePathParams,
	) {
		if (tx instanceof SuiTxBlock) {
			tx.setSender(this.getAddress(derivePathParams));
		}
		const txBytes =
			tx instanceof Uint8Array ? tx : await tx.build({ client: this.client });
		const keyPair = this.getKeypair(derivePathParams);
		return await keyPair.signTransaction(txBytes);
	}

	async signAndSendTxn(
		tx: Uint8Array | Transaction | SuiTxBlock,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse> {
		const { bytes, signature } = await this.signTxn(tx, derivePathParams);
		return this.suiInteractor.sendTx(bytes, signature);
	}

	/**
	 * Simulate the transaction on-chain without submitting it, so no gas is charged.
	 * The transaction is passed to `simulateTransaction` as-is and built by the client.
	 * Accepts `(tx)`, `(tx, derivePathParams)`, `(tx, include)` or `(tx, derivePathParams, include)`.
	 * `include` replaces the default (effects, events, balanceChanges, commandResults).
	 * @returns the effects and events of the transaction, such as object changes, gas cost, event emitted.
	 */
	async dryRunTxn(
		tx: Uint8Array | Transaction | SuiTxBlock,
		derivePathParams?: DerivePathParams,
	): Promise<SimulateTransactionResponse>;
	async dryRunTxn<Include extends SimulateTransactionInclude>(
		tx: Uint8Array | Transaction | SuiTxBlock,
		include: Include,
	): Promise<SimulateTransactionResponse<Include>>;
	async dryRunTxn<Include extends SimulateTransactionInclude>(
		tx: Uint8Array | Transaction | SuiTxBlock,
		derivePathParams: DerivePathParams | undefined,
		include: Include,
	): Promise<SimulateTransactionResponse<Include>>;
	async dryRunTxn(
		tx: Uint8Array | Transaction | SuiTxBlock,
		arg2?: DerivePathParams | SimulateTransactionInclude,
		arg3?: SimulateTransactionInclude,
	): Promise<unknown> {
		// With two arguments, the second is `derivePathParams` if it has any of its keys
		const isDerivePathParams =
			arg3 !== undefined ||
			arg2 === undefined ||
			DERIVE_PATH_KEYS.some((key) => key in arg2);
		const derivePathParams = isDerivePathParams
			? (arg2 as DerivePathParams | undefined)
			: undefined;
		const include = arg3 ?? (isDerivePathParams ? undefined : arg2);
		if (tx instanceof SuiTxBlock) {
			tx.setSender(this.getAddress(derivePathParams));
		}
		return this.suiInteractor.dryRunTx(
			tx,
			include as SimulateTransactionInclude | undefined,
		);
	}

	/**
	 * Transfer the given amount of SUI to the recipient
	 * @param recipient
	 * @param amount
	 * @param derivePathParams
	 */
	async transferSui(
		recipient: string,
		amount: number,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async transferSui<S extends boolean>(
		recipient: string,
		amount: number,
		sign?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async transferSui<S extends boolean>(
		recipient: string,
		amount: number,
		sign: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		const tx = new SuiTxBlock();
		tx.transferSui(recipient, amount);
		return sign
			? ((await this.signAndSendTxn(
					tx,
					derivePathParams,
				)) as SuiKitReturnType<S>)
			: (tx as SuiKitReturnType<S>);
	}

	/**
	 * Transfer to mutliple recipients
	 * @param recipients the recipients addresses
	 * @param amounts the amounts of SUI to transfer to each recipient, the length of amounts should be the same as the length of recipients
	 * @param derivePathParams
	 */
	async transferSuiToMany(
		recipients: string[],
		amounts: number[],
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async transferSuiToMany<S extends boolean>(
		recipients: string[],
		amounts: number[],
		sign?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async transferSuiToMany<S extends boolean>(
		recipients: string[],
		amounts: number[],
		sign: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		const tx = new SuiTxBlock();
		tx.transferSuiToMany(recipients, amounts);
		return sign
			? ((await this.signAndSendTxn(
					tx,
					derivePathParams,
				)) as SuiKitReturnType<S>)
			: (tx as SuiKitReturnType<S>);
	}

	/**
	 * Transfer the given amounts of coin to multiple recipients
	 * @param recipients the list of recipient address
	 * @param amounts the amounts to transfer for each recipient
	 * @param coinType any custom coin type but not SUI
	 * @param derivePathParams the derive path params for the current signer
	 */
	async transferCoinToMany(
		recipients: string[],
		amounts: number[],
		coinType: string,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async transferCoinToMany<S extends boolean>(
		recipients: string[],
		amounts: number[],
		coinType: string,
		sign?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async transferCoinToMany<S extends boolean>(
		recipients: string[],
		amounts: number[],
		coinType: string,
		sign: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		const tx = new SuiTxBlock();
		const owner = this.accountManager.getAddress(derivePathParams);
		if (recipients.length !== amounts.length) {
			throw new Error(
				"transferCoinToMany: recipients.length !== amounts.length",
			);
		}
		// `coinWithBalance` resolves at build time from coin objects and address
		// balance, so wallets holding only address balance also work.
		tx.setSenderIfNotSet(owner);
		recipients.forEach((recipient, i) => {
			tx.transferObjects(
				[coinWithBalance({ type: coinType, balance: amounts[i] })(tx)],
				recipient,
			);
		});

		return sign
			? ((await this.signAndSendTxn(
					tx,
					derivePathParams,
				)) as SuiKitReturnType<S>)
			: (tx as SuiKitReturnType<S>);
	}

	async transferCoin(
		recipient: string,
		amount: number,
		coinType: string,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async transferCoin<S extends boolean>(
		recipient: string,
		amount: number,
		coinType: string,
		sign?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async transferCoin<S extends boolean>(
		recipient: string,
		amount: number,
		coinType: string,
		sign: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		return this.transferCoinToMany(
			[recipient],
			[amount],
			coinType,
			sign,
			derivePathParams,
		);
	}

	async transferObjects(
		objects: SuiObjectArg[],
		recipient: string,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async transferObjects<S extends boolean>(
		objects: SuiObjectArg[],
		recipient: string,
		signAndSend?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async transferObjects<S extends boolean>(
		objects: SuiObjectArg[],
		recipient: string,
		signAndSend: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		const tx = new SuiTxBlock();
		tx.transferObjects(objects, recipient);
		return signAndSend ? await this.signAndSendTxn(tx, derivePathParams) : tx;
	}

	async moveCall(callParams: {
		target: string;
		arguments?: (SuiTxArg | SuiVecTxArg | SuiObjectArg | SuiAmountsArg)[];
		typeArguments?: string[];
		derivePathParams?: DerivePathParams;
	}) {
		const {
			target,
			arguments: args = [],
			typeArguments = [],
			derivePathParams,
		} = callParams;
		const tx = new SuiTxBlock();
		tx.moveCall(target, args, typeArguments);
		return this.signAndSendTxn(tx, derivePathParams);
	}

	/**
	 * Select coins with the given amount and coin type, the total amount is greater than or equal to the given amount
	 * @param amount
	 * @param coinType
	 * @param owner
	 */
	async selectCoinsWithAmount(
		amount: number,
		coinType: string,
		owner?: string,
	) {
		owner = owner || this.accountManager.currentAddress;
		const coins = await this.suiInteractor.selectCoins(owner, amount, coinType);
		return coins;
	}

	/**
	 * stake the given amount of SUI to the validator
	 * @param amount the amount of SUI to stake
	 * @param validatorAddr the validator address
	 * @param sign whether to sign and send the transaction, default is true
	 * @param derivePathParams the derive path params for the current signer
	 */
	async stakeSui(
		amount: number,
		validatorAddr: string,
		derivePathParams?: DerivePathParams,
	): Promise<SuiTransactionBlockResponse>;
	async stakeSui<S extends boolean>(
		amount: number,
		validatorAddr: string,
		sign?: S,
		derivePathParams?: DerivePathParams,
	): Promise<SuiKitReturnType<S>>;
	async stakeSui<S extends boolean>(
		amount: number,
		validatorAddr: string,
		sign: S = true as S,
		derivePathParams?: DerivePathParams,
	) {
		const tx = new SuiTxBlock();
		tx.stakeSui(amount, validatorAddr);
		return sign
			? ((await this.signAndSendTxn(
					tx,
					derivePathParams,
				)) as SuiKitReturnType<S>)
			: (tx as SuiKitReturnType<S>);
	}

	/**
	 * @deprecated Use {@link SuiKit.dryRunTxn}, which has the same behavior.
	 */
	async inspectTxn(
		tx: Uint8Array | Transaction | SuiTxBlock,
		derivePathParams?: DerivePathParams,
	): Promise<SimulateTransactionResponse> {
		return this.dryRunTxn(tx, derivePathParams);
	}
}
