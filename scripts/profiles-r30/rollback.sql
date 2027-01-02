-- Lab only. Disable signing first. Serialize with in-flight verifications.
begin;
set local lock_timeout='3s';
delete from profiles_r29.keys where kid='lab';
commit;
