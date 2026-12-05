import { AppError } from "../../../common/errors/app-error";
import { StudioFilesService } from "../studio-files.service";
import { photoNotShown } from "../../stored-files/photo-cleaner";

/** A110: one old picture the server cannot open (the legacy-HEIC 404) has no address; it does not 404 the whole read. */
describe("A110: a picture that cannot be opened is listed without an address", () => {
  const file = { id: "22222222-2222-4222-8222-222222222222", purpose: "style_asset", kind: null, contentType: "image/heic", bytes: 10n, status: "ready", createdAt: new Date("2027-01-01T00:00:00Z") };
  const make = (signedPhoto: jest.Mock): { view: (f: unknown, r: unknown) => Promise<{ url: string | null }> } =>
    new StudioFilesService({} as never, { signedPhoto } as never, {} as never, {} as never, {} as never) as never;

  it("the photo-not-shown 404 gives url null", async () => {
    const svc = make(jest.fn().mockRejectedValue(photoNotShown("image/heic")));
    expect((await svc.view(file, { type: "owner" })).url).toBeNull();
  });

  it("any other failure still fails", async () => {
    const svc = make(jest.fn().mockRejectedValue(AppError.notFound()));
    await expect(svc.view(file, { type: "owner" })).rejects.toBeInstanceOf(AppError);
  });
});
