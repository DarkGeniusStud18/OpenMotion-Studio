export type DriverId = 'hyperframes' | 'remotion' | string;
export type RenderStatus = 'queued' | 'running' | 'complete' | 'failed' | 'cancelled';
export type ArtifactKind = 'frame' | 'render';
export interface LayerMetadata { id: string; name: string; type?: string; startFrame?: number; durationInFrames?: number; [key: string]: unknown; }
export interface SceneMetadata { id: string; name: string; width: number; height: number; fps: number; durationInFrames: number; driver: DriverId; layers: LayerMetadata[]; }
export interface RenderJob { id: string; status: RenderStatus; progress: number; output?: string; error?: string; }
export interface Artifact { id: string; kind: ArtifactKind; format: string; frame: number; path: string | null; status: string; }
export type PropsSchema = Record<string, { type: 'number' | 'string' | 'boolean'; min?: number; max?: number }>;
export interface MotionDriver { id: DriverId; detect(projectPath: string): Promise<boolean>; load(projectPath: string): Promise<SceneMetadata>; seek(frame: number): Promise<void>; inspect(nodeId?: string): Promise<unknown>; capture(frame: number, options?: Record<string, unknown>): Promise<unknown>; render(options: Record<string, unknown>): Promise<RenderJob>; }
export class DriverRegistry { register(driver: MotionDriver): this; get(id: DriverId): MotionDriver | undefined; list(): MotionDriver[]; detect(projectPath: string): Promise<MotionDriver[]>; resolve(projectPath: string): Promise<MotionDriver | null>; }
export function createRenderJob(input?: Partial<RenderJob>): RenderJob;
export function createArtifact(input: Partial<Artifact> & { kind: ArtifactKind; frame: number }): Artifact;
export function createSceneMetadata(input: SceneMetadata): Readonly<SceneMetadata>;
export function applySafePropsPatch(current: Record<string, unknown>, schema: PropsSchema, patch: Record<string, unknown>): Readonly<Record<string, unknown>>;
export function createOverridesDocument(input?: { projectId?: string; updatedAt?: string; layers?: Record<string, Record<string, unknown>> }): Readonly<{ version: 1; projectId: string | null; updatedAt: string; layers: Record<string, Record<string, unknown>> }>;
export function mergeSceneOverrides(scene: SceneMetadata, document: { version: 1; layers?: Record<string, Record<string, unknown>> }): SceneMetadata;
export function detectProject(projectPath: string): Promise<{ path: string; name: string; drivers: string[]; package: Record<string, unknown> | null }>;
