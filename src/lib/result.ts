import z from "zod"

export const resultSchema = <DataSchema extends z.ZodType>(
  dataSchema: DataSchema,
) =>
  z.discriminatedUnion('error', [
    z.object({
      error: z.literal(false),
      data: dataSchema,
    }),
    z.object({
      error: z.literal(true),
      message: z.string(),
    }),
  ])


export type Success<Data> = { error: false; data: Data }
export type Failure = { error: true; message: string }
export type Result<Data> = Success<Data> | Failure

export const Ok = <Data>(data: Data): Success<Data> => ({ error: false, data })
export const Err = (message: string): Failure => ({ error: true, message })


export type SuccessResult<R extends Result<z.ZodType>> =
  R extends { error: false; data: infer Data } ? Data : never
