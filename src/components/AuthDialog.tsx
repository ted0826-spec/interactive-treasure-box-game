import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

interface FormValues {
  username: string;
  password: string;
}

interface AuthDialogProps {
  trigger?: React.ReactNode;
  defaultTab?: 'login' | 'register';
  onSuccess?: () => void;
}

export function AuthDialog({ trigger, defaultTab = 'login', onSuccess }: AuthDialogProps) {
  const [open, setOpen] = useState(false);
  const { login, register } = useAuth();

  const loginForm = useForm<FormValues>({ defaultValues: { username: '', password: '' } });
  const registerForm = useForm<FormValues>({ defaultValues: { username: '', password: '' } });

  const handleLogin = async (values: FormValues) => {
    try {
      await login(values.username, values.password);
      setOpen(false);
      onSuccess?.();
    } catch (err) {
      loginForm.setError('root', { message: (err as Error).message });
    }
  };

  const handleRegister = async (values: FormValues) => {
    try {
      await register(values.username, values.password);
      setOpen(false);
      onSuccess?.();
    } catch (err) {
      registerForm.setError('root', { message: (err as Error).message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button variant="outline">登入 / 註冊</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>帳號登入</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">登入</TabsTrigger>
            <TabsTrigger value="register">註冊</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 pt-4">
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="username"
                  rules={{ required: '請輸入帳號' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>帳號</FormLabel>
                      <FormControl>
                        <Input placeholder="輸入帳號" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={loginForm.control}
                  name="password"
                  rules={{ required: '請輸入密碼' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>密碼</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="輸入密碼" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {loginForm.formState.errors.root && (
                  <p className="text-sm text-red-500">{loginForm.formState.errors.root.message}</p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? '登入中...' : '登入'}
                </Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 pt-4">
            <Form {...registerForm}>
              <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                <FormField
                  control={registerForm.control}
                  name="username"
                  rules={{
                    required: '請輸入帳號',
                    minLength: { value: 3, message: '帳號至少 3 個字元' },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>帳號</FormLabel>
                      <FormControl>
                        <Input placeholder="至少 3 個字元" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name="password"
                  rules={{
                    required: '請輸入密碼',
                    minLength: { value: 6, message: '密碼至少 6 個字元' },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>密碼</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="至少 6 個字元" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {registerForm.formState.errors.root && (
                  <p className="text-sm text-red-500">{registerForm.formState.errors.root.message}</p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={registerForm.formState.isSubmitting}
                >
                  {registerForm.formState.isSubmitting ? '註冊中...' : '註冊帳號'}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
