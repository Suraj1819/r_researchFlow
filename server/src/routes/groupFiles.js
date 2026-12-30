import { Router } from 'express';
import multer from 'multer';
import { once } from 'node:events';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import * as service from '../services/groupService.js';

const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:50*1024*1024,files:1,fields:0,parts:2}});
const wrap=handler=>(req,res,next)=>Promise.resolve(handler(req,res,next)).catch(next);
function identity(req){
  const userId=req.user?.id||req.user?.user_id||req.auth?.userId;
  const profile=req.profile||req.user?.profile||req.auth?.profile;
  if(!userId||!profile)throw AppError(401,'UNAUTHENTICATED','Authenticated user profile is missing');
  return {userId,profile};
}
function selectedSubmission(req){
  if(req.query.submission_id===undefined)return undefined;
  if(typeof req.query.submission_id!=='string')throw AppError(400,'INVALID_INPUT','Invalid submission ID');
  return req.query.submission_id;
}
function uploadOne(req,res,next){
  upload.single('file')(req,res,err=>err?next(AppError(err.code==='LIMIT_FILE_SIZE'?413:400,'INVALID_FILE',err.code==='LIMIT_FILE_SIZE'?'Maximum file size is 50 MB':'Choose exactly one file')):next());
}

router.get('/:id/files',requireAuth,wrap(async(req,res)=>{
  const {userId,profile}=identity(req);
  res.set('Cache-Control','private, no-store');
  const files=await service.listGroupFiles(req.params.id,userId,profile,selectedSubmission(req));
  res.json({files});
}));
router.post('/:id/files',requireAuth,uploadOne,wrap(async(req,res)=>{
  const {userId,profile}=identity(req);
  const file=await service.uploadGroupFile(req.params.id,userId,profile,req.file);
  res.status(201).json({file});
}));
router.get('/:id/files/zip',requireAuth,wrap(async(req,res,next)=>{
  const {userId,profile}=identity(req);
  const files=await service.getGroupZipFiles(req.params.id,userId,profile,selectedSubmission(req));
  // ZIP is optional at startup: a missing ZIP dependency must not break
  // the group API or ordinary uploads/downloads.
  let module;
  try{module=await import('archiver');}catch(error){
    if(error?.code==='ERR_MODULE_NOT_FOUND')throw AppError(503,'ZIP_NOT_CONFIGURED','ZIP support requires the archiver package on the server');
    throw error;
  }
  const archive=module.ZipArchive?new module.ZipArchive({zlib:{level:1}}):module.default('zip',{zlib:{level:1}});
  let closed=false;
  res.on('close',()=>{if(!res.writableEnded){closed=true;archive.abort();}});
  archive.on('error',err=>{closed=true;if(!res.headersSent)next(err);else res.destroy(err);});
  res.set({'Content-Type':'application/zip','Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="project-files.zip"'});
  archive.pipe(res);
  try{
    const names=new Set();
    for(const file of files){
      if(closed)return;
      const buffer=await service.readSupportingFileForZip(file);
      if(closed)return;
      const original=String(file.original_name||'file').split(/[\\/]/).pop().replace(/[\x00-\x1f\x7f]/g,'')||'file';
      const dot=original.lastIndexOf('.');
      const base=dot>0?original.slice(0,dot):original,ext=dot>0?original.slice(dot):'';
      let name=original,n=2;
      while(names.has(name.toLowerCase()))name=base+' ('+(n++)+')'+ext;
      names.add(name.toLowerCase());
      const entry=once(archive,'entry');
      archive.append(buffer,{name});
      await entry;
    }
    if(!closed)await archive.finalize();
  }catch(err){
    archive.abort();
    if(!closed){if(res.headersSent)res.destroy(err);else next(err);}
  }
}));
router.get('/:id/files/:fileId/download',requireAuth,wrap(async(req,res)=>{
  const {userId,profile}=identity(req);
  const file=await service.getGroupFileUrl(req.params.id,req.params.fileId,userId,profile);
  res.set('Cache-Control','private, no-store');
  res.json(file);
}));
router.delete('/:id/files/:fileId',requireAuth,wrap(async(req,res)=>{
  const {userId,profile}=identity(req);
  res.json(await service.deleteGroupFile(req.params.id,req.params.fileId,userId,profile));
}));
export default router;
