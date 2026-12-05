INSERT INTO users(id,name,password,role) VALUES (1001,'fixture user','fixture-no-login','viewer') ON CONFLICT(id) DO NOTHING;
INSERT INTO clients(id,name,mobile) VALUES (1001,'العميل','0123456789') ON CONFLICT(id) DO NOTHING;
INSERT INTO transactions(id,client_id,user_id,type,amount) VALUES (1001,1001,1001,'debt','18446744073709551615') ON CONFLICT(id) DO NOTHING;
INSERT INTO audit_logs(id,user_id,action_type,table_name,record_id) VALUES (1001,1001,'create','transactions',1001) ON CONFLICT(id) DO NOTHING;
INSERT INTO app_settings(id,setting_key,setting_value) VALUES (1001,'dev-fixture','true') ON CONFLICT(id) DO NOTHING;
