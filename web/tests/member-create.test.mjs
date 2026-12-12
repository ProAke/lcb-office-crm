import test from 'node:test';
import assert from 'node:assert/strict';
import {validateNewMember} from '../src/lib/member-create.ts';
test('validates and normalizes member data without a LINE identifier',()=>{assert.deepEqual(validateNewMember({name:' ชื่อ ',lastname:' สกุล ',phone:'081-234-5678',address:' บ้าน '}),{name:'ชื่อ',lastname:'สกุล',phone:'0812345678',address:'บ้าน'});});
test('rejects malformed inputs',()=>{const v={name:'ชื่อ',lastname:'',phone:'0812345678',address:''};for(const bad of [{...v,name:' '},{...v,phone:'123'},{...v,phone:'08123abc78'},{...v,address:'x'.repeat(1001)}]) assert.equal(validateNewMember(bad),null);});
