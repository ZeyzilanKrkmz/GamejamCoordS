import { Global, Module } from "@nestjs/common";
import { MemoryStore, s3FromEnv, type ObjectStore } from "@baun/storage";

export const STORE = Symbol("STORE");

@Global()
@Module({
  providers: [{ provide: STORE, useFactory: (): ObjectStore => (process.env.STORAGE_DRIVER === "memory" ? new MemoryStore() : s3FromEnv()) }],
  exports: [STORE],
})
export class StorageModule {}
