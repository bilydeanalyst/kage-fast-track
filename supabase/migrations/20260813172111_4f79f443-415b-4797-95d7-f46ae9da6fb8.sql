
INSERT INTO public.profiles (id, full_name, phone, email, is_demo) VALUES
('11111111-1111-4111-8111-000000000001','[DEMO] Chidinma Okafor','+2348031234501','demo.chidinma@kage.test',true),
('11111111-1111-4111-8111-000000000002','[DEMO] Tunde Balogun','+2348031234502','demo.tunde@kage.test',true),
('11111111-1111-4111-8111-000000000003','[DEMO] Aisha Bello','+2348031234503','demo.aisha@kage.test',true),
('11111111-1111-4111-8111-000000000004','[DEMO] Emeka Nwosu','+2348031234504','demo.emeka@kage.test',true),
('11111111-1111-4111-8111-000000000005','[DEMO] Funke Adeyemi','+2348031234505','demo.funke@kage.test',true),
('22222222-2222-4222-8222-000000000001','[DEMO] Sola Adekunle','+2348039876501','demo.sola@kage.test',true),
('22222222-2222-4222-8222-000000000002','[DEMO] Ibrahim Musa','+2348039876502','demo.ibrahim@kage.test',true),
('22222222-2222-4222-8222-000000000003','[DEMO] Kelechi Obi','+2348039876503','demo.kelechi@kage.test',true),
('22222222-2222-4222-8222-000000000004','[DEMO] Yusuf Danjuma','+2348039876504','demo.yusuf@kage.test',true),
('22222222-2222-4222-8222-000000000005','[DEMO] Blessing Eze','+2348039876505','demo.blessing@kage.test',true);

INSERT INTO public.user_roles (user_id, role) VALUES
('11111111-1111-4111-8111-000000000001','customer'),
('11111111-1111-4111-8111-000000000002','customer'),
('11111111-1111-4111-8111-000000000003','customer'),
('11111111-1111-4111-8111-000000000004','customer'),
('11111111-1111-4111-8111-000000000005','customer'),
('22222222-2222-4222-8222-000000000001','driver'),
('22222222-2222-4222-8222-000000000002','driver'),
('22222222-2222-4222-8222-000000000003','driver'),
('22222222-2222-4222-8222-000000000004','driver'),
('22222222-2222-4222-8222-000000000005','driver');

INSERT INTO public.drivers (id, vehicle_type, vehicle_number, is_approved, is_online, completed_deliveries, rating, is_demo) VALUES
('22222222-2222-4222-8222-000000000001','Motorcycle','LAG-421-KJA',true,true,182,4.8,true),
('22222222-2222-4222-8222-000000000002','Motorcycle','LAG-118-EPE',true,true,94,4.6,true),
('22222222-2222-4222-8222-000000000003','Car','LSD-772-AKD',true,false,311,4.9,true),
('22222222-2222-4222-8222-000000000004','Van','KJA-905-LND',false,false,0,5.0,true),
('22222222-2222-4222-8222-000000000005','Motorcycle','IKJ-330-MUS',true,true,57,4.7,true);

INSERT INTO public.orders (customer_id, driver_id, pickup_address, pickup_contact_name, pickup_phone, destination_address, recipient_name, recipient_phone, package_type, package_description, package_size, distance_km, delivery_fee, status, assigned_at, picked_up_at, delivered_at, is_demo) VALUES
('11111111-1111-4111-8111-000000000001',NULL,'14 Adeola Odeku St, Victoria Island','Chidinma','+2348031234501','7 Bode Thomas St, Surulere','Ngozi Okeke','+2348051110001','Document','Signed contract documents','Small',12.4,3632,'PENDING',NULL,NULL,NULL,true),
('11111111-1111-4111-8111-000000000002','22222222-2222-4222-8222-000000000001','22 Awolowo Rd, Ikoyi','Tunde','+2348031234502','5 Allen Ave, Ikeja','Sade Lawal','+2348051110002','Small parcel','Phone accessories','Small',18.2,4776,'IN_TRANSIT',now()-interval '2 hours',now()-interval '1 hour',NULL,true),
('11111111-1111-4111-8111-000000000003','22222222-2222-4222-8222-000000000002','9 Admiralty Way, Lekki Phase 1','Aisha','+2348031234503','31 Opebi Rd, Ikeja','Chuka Umeh','+2348051110003','Food','Jollof rice catering trays','Medium',24.6,6428,'DELIVERED',now()-interval '2 days',now()-interval '2 days',now()-interval '2 days',true),
('11111111-1111-4111-8111-000000000004','22222222-2222-4222-8222-000000000003','120 Herbert Macaulay Way, Yaba','Emeka','+2348031234504','18 Marina St, Lagos Island','Bola Ajayi','+2348051110004','Medium parcel','Laptop in padded case','Medium',8.9,3602,'PICKED_UP',now()-interval '40 minutes',now()-interval '10 minutes',NULL,true),
('11111111-1111-4111-8111-000000000005',NULL,'3 Isaac John St, GRA Ikeja','Funke','+2348031234505','44 Ozumba Mbadiwe Ave, VI','Tosin Ade','+2348051110005','Large parcel','Office printer','Large',21.3,8734,'CONFIRMED',NULL,NULL,NULL,true),
('11111111-1111-4111-8111-000000000001','22222222-2222-4222-8222-000000000005','66 Ogunlana Dr, Surulere','Chidinma','+2348031234501','12 Ademola St, Ikoyi','Uche Nnamdi','+2348051110006','Document','Passport collection','Small',14.1,3938,'DRIVER_ASSIGNED',now()-interval '15 minutes',NULL,NULL,true),
('11111111-1111-4111-8111-000000000002','22222222-2222-4222-8222-000000000001','15 Kofo Abayomi St, VI','Tunde','+2348031234502','8 Freedom Way, Lekki','Amaka Eze','+2348051110007','Small parcel','Cosmetics order','Small',9.7,3446,'DRIVER_ARRIVING',now()-interval '25 minutes',NULL,NULL,true),
('11111111-1111-4111-8111-000000000003',NULL,'2 Ligali Ayorinde St, VI','Aisha','+2348031234503','90 Agege Motor Rd, Mushin','Segun Ola','+2348051110008','Other','Spare car part','Medium',27.8,7404,'CANCELLED',NULL,NULL,NULL,true),
('11111111-1111-4111-8111-000000000004','22222222-2222-4222-8222-000000000003','40 Bourdillon Rd, Ikoyi','Emeka','+2348031234504','21 Toyin St, Ikeja','Rita Peters','+2348051110009','Food','Birthday cake','Medium',19.4,5692,'DELIVERED',now()-interval '5 days',now()-interval '5 days',now()-interval '5 days',true),
('11111111-1111-4111-8111-000000000005','22222222-2222-4222-8222-000000000002','7 Karimu Kotun St, VI','Funke','+2348031234505','13 Randle Ave, Surulere','Femi Salako','+2348051110010','Document','Bank statements','Small',11.2,3416,'DELIVERED',now()-interval '9 days',now()-interval '9 days',now()-interval '9 days',true);
