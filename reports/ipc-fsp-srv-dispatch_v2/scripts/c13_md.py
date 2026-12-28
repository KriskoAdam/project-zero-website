import json
d=json.load(open('fsp_srv_cmdtable.json'))
acc=d['accepted']  # [[cmd,handler],...]  (cmd1 handled separately below if present)
# ensure cmd1 (default handler) included
cmds=dict((c,t) for c,t in acc)
cmds.setdefault(1,0x57e0)
# confident documented names (public SwitchBrew; reference only)
NAME={1:'SetCurrentProcess',2:'OpenDataFileSystemByCurrentProcess',7:'OpenFileSystemWithPatch',
8:'OpenFileSystemWithId',9:'OpenDataFileSystemByProgramId',11:'OpenBisFileSystem',12:'OpenBisStorage',
13:'InvalidateBisCache',17:'OpenHostFileSystem',18:'OpenSdCardFileSystem',19:'FormatSdCardFileSystem',
21:'DeleteSaveDataFileSystem',22:'CreateSaveDataFileSystem',23:'CreateSaveDataFileSystemBySystemSaveDataId',
24:'RegisterSaveDataFileSystemAtomicDeletion',25:'DeleteSaveDataFileSystemBySaveDataSpaceId',
26:'FormatSdCardDryRun',27:'IsExFatSupported',28:'DeleteSaveDataFileSystemBySaveDataAttribute',
30:'OpenGameCardStorage',31:'OpenGameCardFileSystem',32:'ExtendSaveDataFileSystem',33:'DeleteCacheStorage',
34:'GetCacheStorageSize',35:'CreateSaveDataFileSystemWithHashSalt',36:'OpenHostFileSystemWithOption',
51:'OpenSaveDataFileSystem',52:'OpenSaveDataFileSystemBySystemSaveDataId',53:'OpenReadOnlySaveDataFileSystem',
57:'ReadSaveDataFileSystemExtraDataBySaveDataSpaceId',58:'ReadSaveDataFileSystemExtraData',
59:'WriteSaveDataFileSystemExtraData',60:'OpenSaveDataInfoReader',61:'OpenSaveDataInfoReaderBySaveDataSpaceId',
62:'OpenSaveDataInfoReaderOnlyCacheStorage',64:'OpenSaveDataInternalStorageFileSystem',
66:'WriteSaveDataFileSystemExtraDataWithMask',67:'FindSaveDataWithFilter',68:'OpenSaveDataInfoReaderWithFilter',
71:'ReadSaveDataFileSystemExtraDataWithMaskBySaveDataAttribute',80:'OpenSaveDataMetaFile',
100:'OpenImageDirectoryFileSystem',101:'OpenBaseFileSystem',110:'OpenContentStorageFileSystem',
200:'OpenDataStorageByCurrentProcess',202:'OpenDataStorageByDataId',203:'OpenPatchDataStorageByCurrentProcess',
205:'OpenDataStorageByPath',400:'OpenDeviceOperator',500:'OpenSdCardDetectionEventNotifier',
501:'OpenGameCardDetectionEventNotifier',502:'OpenSystemDataUpdateEventNotifier',
510:'OpenSaveDataInfoReaderForInternal',520:'OpenAccessFailureDetectionEventNotifier',
1004:'SetGlobalAccessLogMode',1005:'GetGlobalAccessLogMode',1006:'OutputAccessLogToSdCard',
1100:'OverrideSaveDataTransferTokenSignVerificationKey',1110:'CorruptSaveDataFileSystemByOffset',
1200:'OpenMultiCommitManager',1300:'OpenBisWiper'}
print("| Command ID | Handler address | Documented name (public docs, reference) |")
print("|---:|---|---|")
for c in sorted(cmds):
    print("| %d | sub_%X | %s |"%(c,cmds[c],NAME.get(c,'—')))
print("\nTOTAL accepted:",len(cmds))
