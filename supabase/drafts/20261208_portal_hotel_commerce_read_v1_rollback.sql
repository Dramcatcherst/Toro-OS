BEGIN;
DROP FUNCTION public.toro_portal_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid);
DROP FUNCTION private.toro_hotel_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid);
DROP FUNCTION public.toro_portal_tour_review_read_v1(uuid,uuid,uuid);
DROP FUNCTION private.toro_hotel_tour_review_v1(uuid,uuid,uuid);
DROP FUNCTION public.toro_portal_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid);
DROP FUNCTION private.toro_hotel_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid);
DROP FUNCTION public.toro_portal_hotel_commerce_read_v1(uuid,uuid,uuid,integer,text);
DROP FUNCTION private.toro_hotel_commerce_projection_v1(uuid,uuid,uuid,integer,text);
DROP FUNCTION private.toro_hotel_tour_operator_ok_v1(uuid,uuid,uuid);
DROP FUNCTION private.toro_hotel_commerce_actor_ok_v1(uuid,uuid,uuid);
-- Keep operational rows and their uniqueness even after removing the Portal readers/writers.
-- Re-enable the reviewed functions separately when an installation has accumulated data.
COMMIT;
